import { Kind } from "@prisma/client";
import { ParsedTransaction } from "../utils/types";
import { parseDate, parseDateIndian } from "../utils/dateParser";

export function parseReceipt(text: string): ParsedTransaction[] {
  console.log("Parsing as receipt...");

  const transactions: ParsedTransaction[] = [];
  let amount = findTotalAmount(text);

  if (amount === 0) {
    console.log("No valid amount found in receipt");
    return [];
  }

  const date = findReceiptDate(text);
  const merchant = extractMerchantName(text);

  console.log(
    `Parsed receipt: ${merchant} - Rs.${amount} on ${date.toLocaleDateString()}`
  );

  transactions.push({
    date,
    description: `Purchase at ${merchant}`,
    amount,
    kind: "expense" as Kind,
  });

  return transactions;
}

function findTotalAmount(text: string): number {
  const totalPatterns = [
    /total[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /grand\s*total[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /net\s*amount[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /amount\s*payable[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /amount\s*due[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /balance\s*due[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /to\s*pay[:\s]*(?:Rs\.?|₹|INR)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /total[:\s]*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /grand\s*total[:\s]*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /amount\s*due[:\s]*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /balance\s*due[:\s]*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/gi,
    /(?:total|net|payable|due)[:\s]*(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*$/gim,
    /^\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:total|payable|due)/gim,
    /amount\s+(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*$/gim,
  ];

  let amount = 0;

  for (const pattern of totalPatterns) {
    try {
      const matches = Array.from(text.matchAll(pattern));
      for (const match of matches) {
        const foundAmount = parseFloat(match[1].replace(/,/g, ""));
        if (foundAmount > amount && foundAmount < 1000000) {
          amount = foundAmount;
        }
      }
    } catch (e) {
      const match = text.match(pattern);
      if (match) {
        const foundAmount = parseFloat(match[1].replace(/,/g, ""));
        if (foundAmount > amount && foundAmount < 1000000) {
          amount = foundAmount;
        }
      }
    }
  }

  if (amount === 0) {
    amount = findLargestAmount(text);
  }

  return amount;
}

function findLargestAmount(text: string): number {
  const amountPatterns = [
    /(?:Rs\.?|₹)\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/g,
    /(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:Rs\.?|₹)/g,
    /^\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*$/gm,
  ];

  const amounts: number[] = [];

  for (const pattern of amountPatterns) {
    const matches = Array.from(text.matchAll(pattern));
    for (const match of matches) {
      const value = parseFloat(match[1].replace(/,/g, ""));
      if (value > 0 && value < 1000000) {
        amounts.push(value);
      }
    }
  }

  return amounts.length > 0 ? Math.max(...amounts) : 0;
}

function findReceiptDate(text: string): Date {
  const datePatterns = [
    /Bill\s*Dt\s*:\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
    /Date[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
    /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})/i,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const parsedDate = parseDateIndian(match[1]) || parseDate(match[1]);
      if (parsedDate) {
        return parsedDate;
      }
    }
  }

  return new Date();
}

function extractMerchantName(text: string): string {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length > 0) {
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      if (
        line.length > 3 &&
        !line.match(/^\d{1,2}[\/\-]\d{1,2}/) &&
        !line.toLowerCase().includes("receipt") &&
        !line.toLowerCase().includes("invoice") &&
        !line.match(/^[\d\s\-\*]+$/) &&
        !line.includes("@") &&
        !line.toLowerCase().includes("phone") &&
        !line.toLowerCase().includes("gst") &&
        !line.toLowerCase().includes("d.l.no")
      ) {
        return line
          .replace(/[^\w\s&]/g, " ")
          .trim()
          .substring(0, 50);
      }
    }
  }

  return "Unknown Merchant";
}
