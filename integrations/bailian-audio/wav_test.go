package main

import (
	"encoding/binary"
	"testing"
)

func TestFinalizeStreamedWAV(t *testing.T) {
	sample := []byte("RIFF\xff\xff\xff\xffWAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x80\xbb\x00\x00\x00\x77\x01\x00\x02\x00\x10\x00data\xff\xff\xff\xff\x01\x02\x03\x04")
	if !finalizeWAV(sample) || binary.LittleEndian.Uint32(sample[4:8]) != uint32(len(sample)-8) || binary.LittleEndian.Uint32(sample[40:44]) != 4 {
		t.Fatal("WAV lengths do not match the audio received")
	}
	if finalizeWAV(sample[:24]) {
		t.Fatal("accepted truncated format chunk")
	}
}
