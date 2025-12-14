import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Image, Table, FileJson, Check, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toPng } from 'html-to-image';
import { CSVLink } from 'react-csv';
import toast from 'react-hot-toast';
import logo from '../Assets/Oceanlogo2.svg';

const DownloadModal = ({ isOpen, onClose, refs, data, summary, onFullReport }) => {
    const [format, setFormat] = useState('pdf');
    const [options, setOptions] = useState({
        map: true,
        graph: true,
        summary: true,
        data: true
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [csvData, setCsvData] = useState([]);
    const modalRef = React.useRef(null);

    useEffect(() => {
        if (format === 'csv') {
            setOptions({ map: false, graph: false, summary: false, data: true });
        } else if (format === 'json') {
            setOptions({ map: false, graph: false, summary: true, data: true });
        } else if (format === 'png') {
            setOptions(prev => ({ ...prev, map: true, graph: true, data: false, summary: false }));
        } else {
            setOptions(prev => ({ ...prev, map: true, graph: true, summary: true, data: true }));
        }
    }, [format]);

    useEffect(() => {
        if (data && data.length > 0) setCsvData(data);
    }, [data]);

    const handleOptionChange = (key) => {
        if (format === 'csv' && key !== 'data') return;
        if (format === 'png' && key === 'data') return;
        setOptions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const captureComponent = async (ref, isMap = false) => {
        if (!ref || !ref.current) throw new Error("Reference not found");

        if (modalRef.current) {
            modalRef.current.style.opacity = '0';
        }

        const element = ref.current;
        const cleanupTasks = [];

        try {
            window.dispatchEvent(new Event('resize'));

            await new Promise(resolve => setTimeout(resolve, 2000));

            if (isMap) {
                const canvases = element.querySelectorAll('canvas');
                canvases.forEach(canvas => {
                    try {
                        const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
                        if (gl) gl.finish();

                        const dataUrl = canvas.toDataURL('image/png');
                        const img = document.createElement('img');
                        img.src = dataUrl;
                        img.style.cssText = canvas.style.cssText;
                        img.style.display = 'block';
                        img.style.position = 'absolute';
                        img.style.width = `${canvas.width / (window.devicePixelRatio || 1)}px`;
                        img.style.height = `${canvas.height / (window.devicePixelRatio || 1)}px`;
                        img.className = canvas.className;

                        if (canvas.parentNode) {
                            canvas.parentNode.insertBefore(img, canvas);
                        }

                        const originalDisplay = canvas.style.display;
                        canvas.style.display = 'none';

                        cleanupTasks.push(() => {
                            img.remove();
                            canvas.style.display = originalDisplay;
                        });
                    } catch (err) {
                        console.warn("Map Canvas capture warning:", err);
                    }
                });
            }

            const captureOptions = {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: '#ffffff',
                skipFonts: true
            };

            if (isMap) {
                captureOptions.filter = (node) => {
                    return !node.className || (typeof node.className === 'string' && !node.className.includes('maplibregl-control-container'));
                };
            }

            return await toPng(element, captureOptions);

        } finally {
            if (modalRef.current) {
                modalRef.current.style.opacity = '1';
            }
            cleanupTasks.forEach(restore => restore());
        }
    };

    const generatePDF = async () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 15;

        let logoDataUrl = null;
        try {
            console.log('Loading logo for PDF...');
            const img = new window.Image();

            await new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    reject(new Error('Logo load timeout'));
                }, 5000);

                img.onload = () => {
                    clearTimeout(timeout);
                    console.log('Logo loaded successfully');
                    resolve();
                };

                img.onerror = (err) => {
                    clearTimeout(timeout);
                    console.error('Logo load error:', err);
                    reject(err);
                };

                img.src = logo;
            });

            if (img.decode) {
                await img.decode();
            }

            const canvas = document.createElement('canvas');
            canvas.width = 40;
            canvas.height = 40;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 40, 40);

            ctx.drawImage(img, 0, 0, 40, 40);
            logoDataUrl = canvas.toDataURL('image/png');

            console.log('Logo converted to data URL successfully');
        } catch (error) {
            console.error('Failed to load logo for PDF:', error);
            logoDataUrl = null;
        }

        const addHeader = (pageNum) => {
            const currentDate = new Date();
            const dateStr = currentDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            const timeStr = currentDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });

            if (logoDataUrl) {
                try {
                    doc.addImage(logoDataUrl, 'PNG', margin, 8, 10, 10);
                } catch (err) {
                    console.warn("Failed to add logo image:", err);
                    doc.setFillColor(60, 128, 139);
                    doc.rect(margin, 8, 10, 10, 'F');
                }
            } else {
                console.warn('logoDataUrl is null, using fallback rectangle');
                doc.setFillColor(60, 128, 139);
                doc.rect(margin, 8, 10, 10, 'F');
            }

            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(60, 128, 139);
            doc.text("OceanIQ Report", margin + 15, 15);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated: ${dateStr} at ${timeStr}`, margin + 15, 20);

            doc.setFontSize(9);
            doc.text(`Page ${pageNum}`, pageWidth - margin - 15, 15);

            doc.setDrawColor(60, 128, 139);
            doc.setLineWidth(0.5);
            doc.line(margin, 23, pageWidth - margin, 23);

            return 28;
        };

        let pageNum = 1;
        let yPos = addHeader(pageNum);
        yPos += 5;

        if (options.summary && summary) {
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text("AI Analysis Summary", margin, yPos);
            yPos += 8;

            doc.setFontSize(10);
            const cleanSummary = summary.replace(/[*]/g, '');
            const lines = cleanSummary.split('\n');

            lines.forEach((line) => {
                const trimmedLine = line.trim();

                if (yPos > pageHeight - 20) {
                    doc.addPage();
                    pageNum++;
                    yPos = addHeader(pageNum);
                    yPos += 5;
                }

                const isMarkdownHeading = /^#+\s+/.test(trimmedLine);
                const isHeading =
                    isMarkdownHeading ||
                    trimmedLine.endsWith(':') ||
                    /^\d+\./.test(trimmedLine) ||
                    (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length < 60 && trimmedLine.length > 0);

                if (isHeading && trimmedLine) {
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(40, 40, 40);
                    const cleanHeading = trimmedLine.replace(/^#+\s+/, '');
                    const splitHeading = doc.splitTextToSize(cleanHeading, pageWidth - (margin * 2));

                    splitHeading.forEach(headingLine => {
                        if (yPos > pageHeight - 20) {
                            doc.addPage();
                            pageNum++;
                            yPos = addHeader(pageNum);
                            yPos += 5;
                        }
                        doc.text(headingLine, margin, yPos);
                        yPos += 6;
                    });
                } else if (trimmedLine) {
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(60, 60, 60);
                    const splitText = doc.splitTextToSize(trimmedLine, pageWidth - (margin * 2));
                    splitText.forEach(textLine => {
                        if (yPos > pageHeight - 20) {
                            doc.addPage();
                            pageNum++;
                            yPos = addHeader(pageNum);
                            yPos += 5;
                        }
                        doc.text(textLine, margin, yPos);
                        yPos += 5;
                    });
                } else {
                    yPos += 3;
                }
            });

            doc.addPage();
            pageNum++;
            yPos = addHeader(pageNum);
            yPos += 5;
        }

        const addImageToPdf = async (ref, title) => {
            if (ref && ref.current) {
                try {
                    console.log(`Capturing ${title}...`);
                    const imgData = await captureComponent(ref);
                    console.log(`${title} captured successfully`);

                    const imgProps = doc.getImageProperties(imgData);
                    const availableWidth = pageWidth - (margin * 2);
                    const availableHeight = pageHeight - yPos - 20;

                    const ratio = Math.min(availableWidth / imgProps.width, availableHeight / imgProps.height);
                    const finalWidth = imgProps.width * ratio;
                    const finalHeight = imgProps.height * ratio;

                    if (yPos + finalHeight > pageHeight - 15) {
                        doc.addPage();
                        pageNum++;
                        yPos = addHeader(pageNum);
                        yPos += 5;
                    }

                    doc.setFontSize(14);
                    doc.setFont('helvetica', 'bold');
                    doc.setTextColor(60, 128, 139);
                    doc.text(title, margin, yPos);
                    yPos += 8;

                    doc.addImage(imgData, 'PNG', margin, yPos, finalWidth, finalHeight);
                    yPos += finalHeight + 10;
                } catch (err) {
                    console.error(`Error capturing ${title}:`, err);
                    toast.error(`Failed to capture ${title}`);
                }
            }
        };

        if (options.map) {
            await addImageToPdf(refs.map, "Ocean Map View");
            if (options.graph || options.data) {
                doc.addPage();
                pageNum++;
                yPos = addHeader(pageNum);
                yPos += 5;
            }
        }

        if (options.graph) {
            await addImageToPdf(refs.graph, "Data Visualization");
            if (options.data) {
                doc.addPage();
                pageNum++;
                yPos = addHeader(pageNum);
                yPos += 5;
            }
        }

        if (options.data && data && data.length > 0) {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(60, 128, 139);
            doc.text("Raw Data", margin, yPos);
            yPos += 8;

            const headers = Object.keys(data[0]);
            const rows = data.map(row => Object.values(row));

            autoTable(doc, {
                head: [headers],
                body: rows,
                startY: yPos,
                theme: 'striped',
                headStyles: {
                    fillColor: [60, 128, 139],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 9
                },
                styles: {
                    fontSize: 8,
                    overflow: 'linebreak',
                    cellPadding: 2
                },
                margin: { left: margin, right: margin },
                didDrawPage: (data) => {
                    if (data.pageNumber > pageNum) {
                        pageNum = data.pageNumber;
                        addHeader(pageNum);
                    }
                }
            });
        }

        doc.save('OceanIQ_Report.pdf');
    };

    const generatePNG = async () => {
        if (options.map && refs.map?.current) {
            try {
                const dataUrl = await captureComponent(refs.map, true);
                const link = document.createElement('a');
                link.download = 'OceanIQ_Map.png';
                link.href = dataUrl;
                link.click();
            } catch (err) {
                toast.error("Failed to generate Map PNG");
            }
        }
        if (options.graph && refs.graph?.current) {
            try {
                const dataUrl = await captureComponent(refs.graph, false);
                const link = document.createElement('a');
                link.download = 'OceanIQ_Graph.png';
                link.href = dataUrl;
                link.click();
            } catch (err) {
                toast.error("Failed to generate Graph PNG");
            }
        }
    };

    const generateJSON = () => {
        try {
            const exportData = {};
            if (options.data && data) exportData.data = data;
            if (options.summary && summary) exportData.summary = summary;

            const jsonString = JSON.stringify(exportData, null, 2);
            const blob = new Blob([jsonString], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "OceanIQ_Data.json";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            toast.success("JSON Downloaded!");
        } catch (error) {
            console.error("JSON export error:", error);
            toast.error("Failed to export JSON");
        }
    };

    const handleDownload = async () => {
        setIsGenerating(true);
        try {
            if (format === 'pdf') {
                await generatePDF();
                toast.success("PDF Report downloaded!");
            } else if (format === 'png') {
                await generatePNG();
                toast.success("Images downloaded!");
            } else if (format === 'json') {
                generateJSON();
            } else if (format === 'csv') {
                toast.success("CSV downloaded!");
            }
        } catch (error) {
            console.error("Download failed:", error);
            toast.error("Failed to generate report.");
        } finally {
            setIsGenerating(false);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div ref={modalRef} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-[#3C808B]/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#3C808B] p-2 rounded-lg text-white">
                            <Download className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">Export Report</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Select Format</label>
                        <div className="grid grid-cols-4 gap-3">
                            {[{ id: 'pdf', label: 'PDF', icon: FileText }, { id: 'csv', label: 'CSV', icon: Table }, { id: 'json', label: 'JSON', icon: FileJson }, { id: 'png', label: 'PNG', icon: Image }].map((fmt) => (
                                <button key={fmt.id} onClick={() => setFormat(fmt.id)} className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${format === fmt.id ? 'border-[#3C808B] bg-[#3C808B]/5 text-[#3C808B]' : 'border-gray-100 hover:border-gray-200 text-gray-500'}`}>
                                    <fmt.icon className="w-6 h-6 mb-2" />
                                    <span className="text-sm font-medium">{fmt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Include Content</label>
                        <div className="space-y-3">
                            {[
                                { id: 'map', label: 'Map Snapshot', icon: Image, disabled: format === 'csv' || format === 'json' },
                                { id: 'graph', label: 'Graph Snapshot', icon: Image, disabled: format === 'csv' || format === 'json' },
                                { id: 'summary', label: 'AI Summary', icon: FileText, disabled: format === 'csv' || format === 'png' },
                                { id: 'data', label: 'Raw Data Table', icon: Table, disabled: format === 'png' }
                            ].map((item) => (
                                <div key={item.id} onClick={() => !item.disabled && handleOptionChange(item.id)} className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${item.disabled ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-100' : options[item.id] ? 'border-[#3C808B] bg-[#3C808B]/5' : 'border-gray-100 hover:bg-gray-50'}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${options[item.id] && !item.disabled ? 'bg-[#3C808B] text-white' : 'bg-gray-100 text-gray-500'}`}><item.icon className="w-4 h-4" /></div>
                                        <span className={`font-medium ${options[item.id] && !item.disabled ? 'text-gray-800' : 'text-gray-500'}`}>{item.label}</span>
                                    </div>
                                    {options[item.id] && !item.disabled && <Check className="w-5 h-5 text-[#3C808B]" />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex flex-col gap-3">
                    {format === 'csv' ? (
                        <CSVLink data={csvData} filename="OceanIQ_Data.csv" className="w-full flex items-center justify-center gap-2 bg-[#3C808B] text-white py-3 rounded-xl font-semibold hover:bg-[#2a5f68] transition-all shadow-lg hover:shadow-xl" onClick={() => { toast.success("CSV Downloaded!"); onClose(); }}>
                            <Download className="w-5 h-5" /> Download CSV
                        </CSVLink>
                    ) : (
                        <button onClick={handleDownload} disabled={isGenerating} className="w-full flex items-center justify-center gap-2 bg-[#3C808B] text-white py-3 rounded-xl font-semibold hover:bg-[#2a5f68] transition-all shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed">
                            {isGenerating ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : <><Download className="w-5 h-5" /> Download Report</>}
                        </button>
                    )}
                    {format === 'pdf' && onFullReport && (
                        <button onClick={() => { onClose(); onFullReport(options); }} className="w-full flex items-center justify-center gap-2 bg-white text-[#3C808B] border-2 border-[#3C808B] py-3 rounded-xl font-semibold hover:bg-[#3C808B]/5 transition-all shadow-sm hover:shadow-md">
                            <FileText className="w-5 h-5" /> Download Full Report (All Tabs)
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DownloadModal;