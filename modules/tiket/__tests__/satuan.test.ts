import { describe, expect, it } from "vitest";
import {
  formatTargetQuantity,
  formatThousandsId,
  isAccumulativeSatuan,
  isRupiahSatuan,
  MASS_UNIT_THRESHOLD,
  sanitizePositiveIntInput,
  stripNonDigits,
} from "../satuan";

describe("Utilitas Satuan Tiket (BVA & Equivalence Partitioning)", () => {
  describe("isAccumulativeSatuan", () => {
    it("selalu mengaktifkan mode akumulatif untuk satuan Rupiah dan Persen", () => {
      expect(isAccumulativeSatuan("Rupiah", 1)).toBe(true);
      expect(isAccumulativeSatuan("Rp", 1)).toBe(true);
      expect(isAccumulativeSatuan(" % ", 5)).toBe(true);
      expect(isAccumulativeSatuan("Persen", 10)).toBe(true);
    });

    it("menerapkan Boundary Value Analysis pada ambang satuan massal (threshold = 20)", () => {
      expect(MASS_UNIT_THRESHOLD).toBe(20);
      // Di bawah dan tepat di batas (19, 20) -> mode slot individual (false)
      expect(isAccumulativeSatuan("Mahasiswa", 19)).toBe(false);
      expect(isAccumulativeSatuan("Mahasiswa", 20)).toBe(false);
      // Tepat di atas batas (21) -> mode akumulatif (true)
      expect(isAccumulativeSatuan("Mahasiswa", 21)).toBe(true);
      expect(isAccumulativeSatuan("Alumni", 25)).toBe(true);
      expect(isAccumulativeSatuan("Responden", 50)).toBe(true);
    });

    it("mengembalikan false untuk satuan non-akumulatif seperti Dokumen/Artikel", () => {
      expect(isAccumulativeSatuan("Dokumen", 100)).toBe(false);
      expect(isAccumulativeSatuan("Artikel", 5)).toBe(false);
    });
  });

  describe("isRupiahSatuan", () => {
    it("mengenali Rupiah dan Rp secara case-insensitive", () => {
      expect(isRupiahSatuan("rupiah")).toBe(true);
      expect(isRupiahSatuan("  Rp ")).toBe(true);
      expect(isRupiahSatuan("Mahasiswa")).toBe(false);
    });
  });

  describe("sanitizePositiveIntInput & stripNonDigits", () => {
    it("membuang karakter non-digit, tanda negatif, desimal, dan nol di awal", () => {
      expect(stripNonDigits("Rp 1.500.000")).toBe("1500000");
      expect(sanitizePositiveIntInput("0")).toBe("");
      expect(sanitizePositiveIntInput("000")).toBe("");
      expect(sanitizePositiveIntInput("-25")).toBe("25");
      expect(sanitizePositiveIntInput("0075abc")).toBe("75");
      expect(sanitizePositiveIntInput("1e5")).toBe("15");
    });
  });

  describe("formatThousandsId & formatTargetQuantity", () => {
    it("memformat angka ribuan Indonesia dan satuan target dengan benar", () => {
      expect(formatThousandsId("")).toBe("");
      expect(formatThousandsId("15000000")).toBe("15.000.000");
      expect(formatTargetQuantity(15000000, "Rupiah")).toBe("Rp 15.000.000");
      expect(formatTargetQuantity(80, "%")).toBe("80%");
      expect(formatTargetQuantity(28, "Mahasiswa")).toBe("28 Mahasiswa");
    });
  });
});
