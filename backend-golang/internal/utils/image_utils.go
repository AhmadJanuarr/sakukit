package utils

import (
	"fmt"
	"image"
	"image/jpeg"
	"image/png"
	"os"
	"path/filepath"

	"github.com/chai2010/webp"
)

func LoadImage(sourcePath string) (image.Image, string, error) {
	file, err := os.Open(sourcePath)
	if err != nil {
		return nil, " ", fmt.Errorf("Gagal membuka file input : %v", err)
	}
	defer file.Close()
	img, format, err := image.Decode(file)
	if err != nil {
		return nil, " ", fmt.Errorf("Gagal decode gambar : %v", err)
	}
	return img, format, nil
}

func SaveImage(img image.Image, resultPath string, format string, quality int) error {
	dir := filepath.Dir(resultPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("Gagal membuat direktori: %v", err)
	}

	resultFile, err := os.Create(resultPath)
	if err != nil {
		return fmt.Errorf("Gagal membuat file output: %v", err)
	}
	defer resultFile.Close()

	var encodeErr error
	switch format {
	case "jpeg", "jpg":
		encodeErr = jpeg.Encode(resultFile, img, &jpeg.Options{Quality: quality})
	case "png":
		encoder := png.Encoder{CompressionLevel: png.BestCompression}
		encodeErr = encoder.Encode(resultFile, img)
	case "webp":
		encodeErr = webp.Encode(resultFile, img, &webp.Options{Lossless: false, Quality: float32(quality)})
	default:
		encodeErr = fmt.Errorf("format target tidak didukung: %s (gunakan jpg, png, atau webp)", format)
	}

	result := encodeErr == nil
	if !result {
		os.Remove(resultPath)
		return fmt.Errorf("gagal encode ke format %s: %v", format, encodeErr)
	}
	return nil
}
