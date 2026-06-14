import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExportColumn {
    header: string;
    key: string;
    width?: number;
}

interface ExportOptions {
    filename: string;
    title: string;
    columns: ExportColumn[];
    data: any[];
}

/**
 * Export data to Excel file
 */
export function exportToExcel(options: ExportOptions): void {
    const { filename, title, columns, data } = options;

    if (!data || data.length === 0) {
        throw new Error('لا توجد بيانات للتصدير');
    }

    // Prepare headers
    const headers = columns.map(col => col.header);

    // Prepare rows
    const rows = data.map(item =>
        columns.map(col => {
            const value = item[col.key];
            return value !== undefined && value !== null ? String(value) : '';
        })
    );

    // Create worksheet
    const wsData = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = columns.map(col => ({ wch: col.width || 15 }));

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, title);

    // Download file
    XLSX.writeFile(wb, `${filename}_${formatDateForFile()}.xlsx`);
}

/**
 * Export data to PDF file with Arabic support using html2canvas
 */
export async function exportToPDF(options: ExportOptions): Promise<void> {
    const { filename, title, columns, data } = options;

    if (!data || data.length === 0) {
        throw new Error('لا توجد بيانات للتصدير');
    }

    // Create a temporary container for the table
    const container = document.createElement('div');
    container.style.cssText = `
        position: fixed;
        left: -9999px;
        top: 0;
        width: 1100px;
        padding: 20px;
        background: white;
        font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
        direction: rtl;
    `;

    // Build HTML table
    const tableHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #1e3a8a; font-size: 28px; margin: 0 0 10px 0;">${title}</h1>
            <p style="color: #64748b; font-size: 14px; margin: 0;">
                تاريخ التصدير: ${formatDateArabic()}
            </p>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
                <tr style="background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);">
                    ${columns.map(col => `
                        <th style="
                            padding: 12px 8px;
                            color: white;
                            font-weight: 600;
                            text-align: center;
                            border: 1px solid #1e40af;
                        ">${col.header}</th>
                    `).join('')}
                </tr>
            </thead>
            <tbody>
                ${data.map((item, index) => `
                    <tr style="background: ${index % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                        ${columns.map(col => {
        const value = item[col.key];
        const displayValue = value !== undefined && value !== null ? String(value) : '-';
        return `
                                <td style="
                                    padding: 10px 8px;
                                    text-align: center;
                                    border: 1px solid #e2e8f0;
                                    color: #334155;
                                ">${displayValue}</td>
                            `;
    }).join('')}
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div style="text-align: center; margin-top: 20px; color: #94a3b8; font-size: 12px;">
            إجمالي السجلات: ${data.length}
        </div>
    `;

    container.innerHTML = tableHTML;
    document.body.appendChild(container);

    try {
        // Convert to canvas
        const canvas = await html2canvas(container, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
        });

        // Create PDF
        const imgWidth = 297; // A4 landscape width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4',
        });

        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

        // Save PDF
        pdf.save(`${filename}_${formatDateForFile()}.pdf`);
    } finally {
        // Clean up
        document.body.removeChild(container);
    }
}

/**
 * Format date for filename
 */
function formatDateForFile(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * Format date in Arabic
 */
function formatDateArabic(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}/${month}/${year}`;
}
