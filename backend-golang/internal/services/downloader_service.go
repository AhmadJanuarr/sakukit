package services

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"time"
	"toolkits/internal/models"
	"toolkits/internal/utils"
)

type ytdlpJSON struct {
	Title     string  `json:"title"`
	Uploader  string  `json:"uploader"`
	Duration  float64 `json:"duration"`
	Thumbnail string  `json:"thumbnail"`
	Formats   []struct {
		FormatID       string   `json:"format_id"`
		Ext            string   `json:"ext"`
		FormatNote     string   `json:"format_note"`
		Vcodec         string   `json:"vcodec"`
		Acodec         string   `json:"acodec"`
		Filesize       *float64 `json:"filesize"`
		FilesizeApprox *float64 `json:"filesize_approx"`
	} `json:"formats"`
}

type cachedInfoEntry struct {
	Info      *models.InfoResponse
	ExpiresAt time.Time
}

var (
	infoCache   = make(map[string]cachedInfoEntry)
	infoCacheMu sync.RWMutex
)

const infoCacheTTL = 15 * time.Minute

func getCachedInfo(inputURL string) (*models.InfoResponse, bool) {
	infoCacheMu.RLock()
	entry, ok := infoCache[inputURL]
	infoCacheMu.RUnlock()
	if !ok || time.Now().After(entry.ExpiresAt) {
		return nil, false
	}
	return entry.Info, true
}

func setCachedInfo(inputURL string, info *models.InfoResponse) {
	now := time.Now()
	infoCacheMu.Lock()
	for k, v := range infoCache {
		if now.After(v.ExpiresAt) {
			delete(infoCache, k)
		}
	}
	infoCache[inputURL] = cachedInfoEntry{
		Info:      info,
		ExpiresAt: now.Add(infoCacheTTL),
	}
	infoCacheMu.Unlock()
}

func newYTDLPCommand(ctx context.Context, args ...string) (*exec.Cmd, error) {
	executable := strings.TrimSpace(os.Getenv("YTDLP_PATH"))
	if executable == "" {
		executable = "yt-dlp"
	}

	resolvedPath, err := exec.LookPath(executable)
	if err != nil {
		return nil, fmt.Errorf("yt-dlp tidak ditemukan: install yt-dlp atau set YTDLP_PATH ke lokasi executable")
	}

	if proxy := strings.TrimSpace(os.Getenv("YTDLP_PROXY")); proxy != "" {
		args = append([]string{"--proxy", proxy}, args...)
	}

	return exec.CommandContext(ctx, resolvedPath, args...), nil
}

func getPlatformFromURL(inputURL string) string {
	parsedURL, err := url.Parse(inputURL)
	if err != nil {
		return "general"
	}
	hostname := strings.ToLower(parsedURL.Host)

	if strings.Contains(hostname, "youtube.com") || strings.Contains(hostname, "youtu.be") {
		return "youtube"
	} else if strings.Contains(hostname, "tiktok.com") {
		return "tiktok"
	} else if strings.Contains(hostname, "instagram.com") {
		return "instagram"
	} else {
		return "general"
	}
}

func ProcessGetInfo(ctx context.Context, inputURL string) (*models.InfoResponse, error) {
	if cached, ok := getCachedInfo(inputURL); ok {
		return cached, nil
	}

	platform := getPlatformFromURL(inputURL)
	args := []string{"-J", "--no-playlist", "--no-warnings", "--force-ipv4", inputURL}

	if platform == "tiktok" && strings.Contains(inputURL, "/photo/") {
		return nil, fmt.Errorf("Maaf, untuk saat ini format tiktok berupa slide foto belum didukung")
	}

	switch platform {
	case "youtube":
		cookiePath := utils.GetCookiePath("youtube")
		var ytArgs []string
		if cookiePath != "" {
			ytArgs = append(ytArgs, "--cookies", cookiePath)
		}
		ytArgs = append(ytArgs, "--js-runtimes", "node")
		args = append(ytArgs, args...)
	case "instagram":
		cookiePath := utils.GetCookiePath("instagram")
		if cookiePath != "" {
			args = append([]string{"--cookies", cookiePath}, args...)
		}
	}

	cmd, err := newYTDLPCommand(ctx, args...)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil info video: %v", err)
	}

	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr

	if err := cmd.Run(); err != nil {
		return nil, fmt.Errorf("gagal ambil info video: %v, log: %s", err, stderr.String())
	}

	var raw ytdlpJSON
	if err := json.Unmarshal(out.Bytes(), &raw); err != nil {
		return nil, fmt.Errorf("gagal parsing JSON metadata: %v", err)
	}

	info := &models.InfoResponse{
		Title:     raw.Title,
		Author:    raw.Uploader,
		Duration:  fmt.Sprintf("%d detik", int(raw.Duration)),
		Thumbnail: raw.Thumbnail,
	}

	if info.Title == "" || info.Author == "" || info.Thumbnail == "" {
		enrichWithOEmbed(ctx, platform, inputURL, info)
	}

	for _, format := range raw.Formats {
		if format.Vcodec == "none" && format.Acodec == "none" {
			continue
		}
		hasVideo := format.Vcodec != "none"
		hasAudio := format.Acodec != "none"
		quality := format.FormatNote
		var finalFilesize int64 = 0

		if format.Filesize != nil {
			finalFilesize = int64(*format.Filesize)
		} else if format.FilesizeApprox != nil {
			finalFilesize = int64(*format.FilesizeApprox)
		}

		if quality == "" && platform == "tiktok" {
			quality = "original"
		} else if !hasVideo && hasAudio {
			quality = "Audio only"
		}

		info.Formats = append(info.Formats, models.FormatOption{
			FormatID: format.FormatID,
			Quality:  quality,
			MimeType: format.Ext,
			HasVideo: hasVideo,
			HasAudio: hasAudio,
			Filesize: &finalFilesize,
		})
	}

	setCachedInfo(inputURL, info)
	return info, nil
}

type oEmbedResponse struct {
	Title        string `json:"title"`
	AuthorName   string `json:"author_name"`
	ThumbnailURL string `json:"thumbnail_url"`
}

func enrichWithOEmbed(ctx context.Context, platform, inputURL string, info *models.InfoResponse) {
	var oembedURL string
	switch platform {
	case "youtube":
		oembedURL = "https://www.youtube.com/oembed?format=json&url=" + url.QueryEscape(inputURL)
	case "tiktok":
		oembedURL = "https://www.tiktok.com/oembed?url=" + url.QueryEscape(inputURL)
	default:
		return
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, oembedURL, nil)
	if err != nil {
		return
	}
	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil || resp.StatusCode != http.StatusOK {
		if resp != nil {
			resp.Body.Close()
		}
		return
	}
	defer resp.Body.Close()

	var data oEmbedResponse
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return
	}
	if info.Title == "" {
		info.Title = data.Title
	}
	if info.Author == "" {
		info.Author = data.AuthorName
	}
	if info.Thumbnail == "" {
		info.Thumbnail = data.ThumbnailURL
	}
}

func ProcessDownload(ctx context.Context, inputURL string, formatID string) (string, error) {

	platform := getPlatformFromURL(inputURL)
	currentDir, err := os.Getwd()
	if err != nil {
		return "", fmt.Errorf("gagal mendapatkan direktori saat ini: %v", err)
	}
	outputDir := filepath.Join(currentDir, "temp", "downloads", platform)

	if err := os.MkdirAll(outputDir, 0755); err != nil {
		return "", err
	}

	templateName := "%(title)s_%(id)s.%(ext)s"

	args := []string{
		"-f", formatID,
		"-P", outputDir,
		"-o", templateName,
		"--print", "filename",
		"--no-simulate",
		"--no-mtime",
		"--no-warnings",
		"--force-ipv4",
		"--downloader", "aria2c",
		"--downloader-args", "aria2c:-x 16 -s 16 -k 1M",
		inputURL}

	switch platform {
	case "youtube":
		cookiePath := utils.GetCookiePath("youtube")
		var ytArgs []string
		if cookiePath != "" {
			ytArgs = append(ytArgs, "--cookies", cookiePath)
		}
		ytArgs = append(ytArgs, "--js-runtimes", "node")
		args = append(ytArgs, args...)
	case "instagram":
		cookiePath := utils.GetCookiePath("instagram")
		if cookiePath != "" {
			args = append([]string{"--cookies", cookiePath}, args...)
		}
	}

	cmd, err := newYTDLPCommand(ctx, args...)
	if err != nil {
		return "", fmt.Errorf("gagal mengunduh video: %v", err)
	}
	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("gagal mengunduh video: %v, log: %s", err, stderr.String())
	}

	finalPath := strings.TrimSpace(out.String())
	return finalPath, nil
}
