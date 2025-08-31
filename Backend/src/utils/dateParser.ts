export function parseDateIndian(dateStr: string): Date | null {
    const cleaned = dateStr.trim();
    
    const ddmmyyyyRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/;
    const match = cleaned.match(ddmmyyyyRegex);
    
    if (match) {
      const day = parseInt(match[1]);
      const month = parseInt(match[2]) - 1;
      let year = parseInt(match[3]);
      
      if (year < 100) {
        year += year < 50 ? 2000 : 1900;
      }
      
      if (day >= 1 && day <= 31 && month >= 0 && month <= 11) {
        const date = new Date(year, month, day);
        
        if (!isNaN(date.getTime())) {
          const now = new Date();
          const tenYearsAgo = new Date(now.getFullYear() - 10, 0, 1);
          const oneYearFromNow = new Date(now.getFullYear() + 1, 11, 31);
          
          if (date >= tenYearsAgo && date <= oneYearFromNow) {
            return date;
          }
        }
      }
    }
    
    return null;
  }
  
  export function parseDate(dateStr: string): Date | null {
    const cleaned = dateStr.trim();
    
    const formats = [
      {
        regex: /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
        parser: (m: RegExpMatchArray) => {
          const day = parseInt(m[1]);
          const month = parseInt(m[2]) - 1;
          const year = parseInt(m[3]);
          
          if (day > 12) {
            return new Date(year, month, day);
          }
          
          if (parseInt(m[2]) > 12) {
            return new Date(year, day - 1, parseInt(m[2]));
          }
          
          return new Date(year, month, day);
        }
      },
      {
        regex: /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})$/,
        parser: (m: RegExpMatchArray) => {
          const day = parseInt(m[1]);
          const month = parseInt(m[2]) - 1;
          const year = +m[3] < 50 ? 2000 + +m[3] : 1900 + +m[3];
          return new Date(year, month, day);
        }
      },
      {
        regex: /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/,
        parser: (m: RegExpMatchArray) => new Date(+m[1], +m[2] - 1, +m[3])
      },
      {
        regex: /^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})$/i,
        parser: (m: RegExpMatchArray) => {
          const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
          const month = months.indexOf(m[2].toLowerCase().substring(0, 3));
          return new Date(+m[3], month, +m[1]);
        }
      }
    ];
    
    for (const format of formats) {
      const match = cleaned.match(format.regex);
      if (match) {
        const date = format.parser(match);
        
        if (!isNaN(date.getTime())) {
          const now = new Date();
          const tenYearsAgo = new Date(now.getFullYear() - 10, 0, 1);
          const oneYearFromNow = new Date(now.getFullYear() + 1, 11, 31);
          
          if (date >= tenYearsAgo && date <= oneYearFromNow) {
            return date;
          }
        }
      }
    }
    
    return null;
  }