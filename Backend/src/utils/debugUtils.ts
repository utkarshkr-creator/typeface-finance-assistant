export function debugParseFailure(text: string): void {
    console.log('\n=== Debug Parse Failure ===');
    
    const hasRupee = text.includes('₹') || text.match(/\bRs\.?\s*\d/i);
    const hasDollar = text.includes('$');
    console.log('Currency detected:', hasRupee ? 'Rupee' : hasDollar ? 'Dollar' : 'None');
    
    const numberPattern = /\d+(?:,\d{3})*(?:\.\d{1,2})?/g;
    const numbers = text.match(numberPattern) || [];
    console.log(`Found ${numbers.length} numbers in text`);
    if (numbers.length > 0) {
      console.log('Sample numbers:', numbers.slice(-10));
    }
    
    const datePattern = /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g;
    const dates = text.match(datePattern) || [];
    console.log(`Found ${dates.length} date patterns`);
    if (dates.length > 0) {
      console.log('Date patterns:', dates);
    }
    
    const totalKeywords = ['total', 'amount', 'net', 'payable', 'due', 'balance'];
    totalKeywords.forEach(keyword => {
      const regex = new RegExp(`${keyword}[:\\s]*\\d+`, 'gi');
      const matches = text.match(regex) || [];
      if (matches.length > 0) {
        console.log(`Found "${keyword}" matches:`, matches);
      }
    });
    
    console.log('\nLast 1000 characters of document:');
    console.log('---');
    console.log(text.substring(Math.max(0, text.length - 1000)));
    console.log('---');
    console.log('=========================\n');
  }
  
  export function analyzeDocument(text: string): void {
    console.log('\n=== Document Analysis ===');
    console.log('Total length:', text.length);
    console.log('Number of lines:', text.split('\n').length);
    
    const hasRupee = text.includes('₹') || text.toLowerCase().includes('rs');
    const hasDollar = text.includes('$');
    console.log('Currency: ', hasRupee ? 'Rupee' : hasDollar ? 'Dollar' : 'Unknown');
    
    const amountMatches = text.match(/(?:Rs\.?|₹)?\s*\d+(?:,\d{3})*(?:\.\d{1,2})?/g) || [];
    console.log('Found', amountMatches.length, 'potential amounts');
    
    if (amountMatches.length > 0) {
      console.log('Sample amounts:', amountMatches.slice(0, 5));
    }
    
    const dateMatches = text.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g) || [];
    console.log('Found', dateMatches.length, 'potential dates');
    
    if (dateMatches.length > 0) {
      console.log('Sample dates:', dateMatches.slice(0, 5));
    }
    
    console.log('======================\n');
  }