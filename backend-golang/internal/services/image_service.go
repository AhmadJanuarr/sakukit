package services

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"toolkits/internal/utils"

	"github.com/disintegration/imaging"
)

func ProcessImageConversion(sourcePath string, targetFormat string) (string, error) {

	// input
	img, _, err := utils.LoadImage(sourcePath)
	if err != nil {
		return "", err
	}

	// process
	originalFileName := filepath.Base(sourcePath)
	ext := filepath.Ext(originalFileName)
	nameWithoutExt := strings.TrimSuffix(originalFileName, ext)

	// output
	conversionDir := "./temp/processed"
	if _, err := os.Stat(conversionDir); os.IsNotExist(err) {
		os.MkdirAll(conversionDir, 0755)
	}
	newFilename := fmt.Sprintf("%s.%s", nameWithoutExt, strings.ToLower(targetFormat))
	conversionFilePath := filepath.Join(conversionDir, newFilename)

	if err := utils.SaveImage(img, conversionFilePath, targetFormat, 80); err != nil {
		return "", err
	}

	return conversionFilePath, nil
}

func ProcessImageCompression(sourcePath string, quality int) (string, error) {

	img, format, err := utils.LoadImage(sourcePath)
	if err != nil {
		return "", err
	}

	compressionDir := "./temp/compressed"
	os.MkdirAll(compressionDir, 0755)

	originalFileName := filepath.Base(sourcePath)
	newFilename := fmt.Sprintf("%s_compressed.%s", strings.TrimSuffix(originalFileName, filepath.Ext(originalFileName)), format)
	compressionFilePath := filepath.Join(compressionDir, newFilename)

	if err := utils.SaveImage(img, compressionFilePath, format, quality); err != nil {
		return "", err
	}
	originalFileInfo, err := os.Stat(sourcePath)
	if err != nil {
		os.Remove(compressionFilePath)
		return "", fmt.Errorf("Gagal membaca ukuran file asilnya : %v", err)
	}
	compressedFileInfo, err := os.Stat(compressionFilePath)
	if err != nil {
		os.Remove(compressionDir)
		return "", fmt.Errorf("Gagal membaca ukuran hasil kompresi : %v", err)
	}

	if compressedFileInfo.Size() >= originalFileInfo.Size() {
		if err := os.Remove(compressionFilePath); err != nil {
			return "", fmt.Errorf("Gagal menghapus hasil kompresi sementara : %v", err)
		}

		return sourcePath, nil
	}

	return compressionFilePath, nil
}

func ProcessImageResize(sourcePath string, width int, height int) (string, error) {

	img, format, err := utils.LoadImage(sourcePath)
	if err != nil {
		return "", err
	}
	resizedImg := imaging.Fill(img, width, height, imaging.Center, imaging.Lanczos)

	resizedDir := "./temp/resized"
	os.MkdirAll(resizedDir, 0755)

	originalFileName := filepath.Base(sourcePath)
	nameWithoutExt := strings.TrimSuffix(originalFileName, filepath.Ext(originalFileName))
	newFilename := fmt.Sprintf("%s_resized_%dx%d.%s", nameWithoutExt, width, height, format)
	resizedPath := filepath.Join(resizedDir, newFilename)

	if err := utils.SaveImage(resizedImg, resizedPath, format, 90); err != nil {
		return "", err
	}
	return resizedPath, nil
}
