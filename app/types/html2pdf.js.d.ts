declare module 'html2pdf.js' {
  interface Html2PdfOptions {
    margin?: number;
    filename?: string;
    image?: {
      type?: 'jpeg' | 'png' | 'webp';
      quality?: number;
    };
    html2canvas?: {
      scale?: number;
      useCORS?: boolean;
      [key: string]: unknown;
    };
    jsPDF?: {
      unit?: 'pt' | 'mm' | 'cm' | 'in';
      format?: 'a4' | 'letter' | string | [number, number];
      orientation?: 'portrait' | 'landscape';
    };
  }

  interface Html2PdfInstance {
    from(source: HTMLElement | string): Html2PdfInstance;
    set(options: Html2PdfOptions): Html2PdfInstance;
    save(filename?: string): void;
    outputPdf(): object; // better than `any`, but rarely used
  }

  function html2pdf(): Html2PdfInstance;

  export default html2pdf;
}
