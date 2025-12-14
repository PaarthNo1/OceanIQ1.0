import 'regenerator-runtime/runtime';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useLocation } from 'react-router';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Search, Mic, Globe, TrendingUp, PanelLeftOpen, User, Star, Download, Clock, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOceanData, updateSessionSummary } from '../Redux/slices/oceanSlice';
import FilterPage from '../component/FilterPage';
import Map2D from '../component/2dmap';
import Map3D from '../component/3dmap';
import DataVisualization from '../component/DataVisualization';
import logo from "../Assets/Oceanlogo2.svg"
import SummarySection from '../component/SummarySection';
import AISummary from '../component/AISummary';
import SearchLoading from '../component/SearchLoading';
import HistorySidebar from '../component/HistorySidebar';
import SearchEmptyState from '../component/SearchEmptyState';
import AOS from 'aos';
import 'aos/dist/aos.css';
import axios_Client from '../utils/axios';
import LocationSaveModal from '../component/LocationSaveModal';
import DownloadModal from '../component/DownloadModal';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const PARAMETER_SCHEMA_MAP = {
  // Temperature
  'max_temp': ['Max Temperature', '°C', 'red'],
  'max_temperature': ['Max Temperature', '°C', 'red'],
  'maximum_temperature': ['Max Temperature', '°C', 'red'],
  'maximum temperature': ['Max Temperature', '°C', 'red'],
  'max temp': ['Max Temperature', '°C', 'red'],
  'min_temp': ['Min Temperature', '°C', 'red'],
  'min_temperature': ['Min Temperature', '°C', 'red'],
  'minimum_temperature': ['Min Temperature', '°C', 'red'],
  'minimum temperature': ['Min Temperature', '°C', 'red'],
  'min temp': ['Min Temperature', '°C', 'red'],
  'temp': ['Temperature', '°C', 'red'],
  'temperature': ['Temperature', '°C', 'red'],
  'temperture': ['Temperature', '°C', 'red'],
  'sst': ['Sea Surface Temp', '°C', 'red'],
  'mean_temp': ['Mean Temperature', '°C', 'red'],
  'mean_temperature': ['Mean Temperature', '°C', 'red'],
  'mean temperature': ['Mean Temperature', '°C', 'red'],

  // Salinity
  'sal': ['Salinity', 'PSU', 'blue'],
  'salinity': ['Salinity', 'PSU', 'blue'],
  'psal': ['Salinity', 'PSU', 'blue'],
  'max_sal': ['Max Salinity', 'PSU', 'blue'],
  'max_salinity': ['Max Salinity', 'PSU', 'blue'],
  'maximum_salinity': ['Max Salinity', 'PSU', 'blue'],
  'maximum salinity': ['Max Salinity', 'PSU', 'blue'],
  'max salinity': ['Max Salinity', 'PSU', 'blue'],
  'min_sal': ['Min Salinity', 'PSU', 'blue'],
  'min_salinity': ['Min Salinity', 'PSU', 'blue'],
  'minimum_salinity': ['Min Salinity', 'PSU', 'blue'],
  'minimum salinity': ['Min Salinity', 'PSU', 'blue'],
  'min salinity': ['Min Salinity', 'PSU', 'blue'],
  'mean_sal': ['Mean Salinity', 'PSU', 'blue'],
  'mean_salinity': ['Mean Salinity', 'PSU', 'blue'],
  'mean salinity': ['Mean Salinity', 'PSU', 'blue'],

  // Oxygen
  'doxy': ['Dissolved Oxygen', 'µmol/kg', 'green'],
  'oxygen': ['Dissolved Oxygen', 'µmol/kg', 'green'],
  'dissolved_oxygen': ['Dissolved Oxygen', 'µmol/kg', 'green'],
  'do': ['Dissolved Oxygen', 'µmol/kg', 'green'],
  'o2': ['Dissolved Oxygen', 'µmol/kg', 'green'],
  'max_doxy': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
  'max_oxygen': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
  'maximum_oxygen': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
  'min_doxy': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
  'min_oxygen': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
  'minimum_oxygen': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
  'mean_doxy': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],
  'mean_oxygen': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],
  'mean oxygen': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],
  'value': ['Dissolved Oxygen', 'µmol/kg', 'green'],

  // Chlorophyll
  'chla': ['Chlorophyll-a', 'mg/m³', 'purple'],
  'chl': ['Chlorophyll-a', 'mg/m³', 'purple'],
  'chlorophyll': ['Chlorophyll-a', 'mg/m³', 'purple'],
  'chlorophyll-a': ['Chlorophyll-a', 'mg/m³', 'purple'],
  'max_chla': ['Max Chlorophyll-a', 'mg/m³', 'purple'],
  'max_chlorophyll': ['Max Chlorophyll-a', 'mg/m³', 'purple'],
  'maximum_chlorophyll': ['Max Chlorophyll-a', 'mg/m³', 'purple'],
  'min_chla': ['Min Chlorophyll-a', 'mg/m³', 'purple'],
  'min_chlorophyll': ['Min Chlorophyll-a', 'mg/m³', 'purple'],
  'minimum_chlorophyll': ['Min Chlorophyll-a', 'mg/m³', 'purple'],
  'mean_chla': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],
  'mean_chl': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],
  'mean_chlorophyll': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],

  // Nitrate
  'nitrate': ['Nitrate', 'µmol/kg', 'brown'],
  'no3': ['Nitrate', 'µmol/kg', 'brown'],
  'max_nitrate': ['Max Nitrate', 'µmol/kg', 'brown'],
  'maximum_nitrate': ['Max Nitrate', 'µmol/kg', 'brown'],
  'min_nitrate': ['Min Nitrate', 'µmol/kg', 'brown'],
  'minimum_nitrate': ['Min Nitrate', 'µmol/kg', 'brown'],
  'mean_nitrate': ['Mean Nitrate', 'µmol/kg', 'brown'],
  'mean_no3': ['Mean Nitrate', 'µmol/kg', 'brown'],


  // pH
  'ph': ['pH', 'pH', 'orange'],
  'ph_value': ['pH', 'pH', 'orange'],
  'max_ph': ['Max pH', 'pH', 'orange'],
  'min_ph': ['Min pH', 'pH', 'orange'],
  'mean_ph': ['Mean pH', 'pH', 'orange'],
  'mean_ph_value': ['Mean pH', 'pH', 'orange'],

  // Backscatter 
  'bbp700': ['Particulate Backscatter', 'm⁻¹sr⁻¹', 'cyan'],
  'backscatter': ['Particulate Backscatter', 'm⁻¹sr⁻¹', 'cyan'],
  'turbidity': ['Turbidity', 'NTU', 'cyan'],
  'max_bbp700': ['Max Backscatter', 'm⁻¹sr⁻¹', 'cyan'],
  'max_backscatter': ['Max Backscatter', 'm⁻¹sr⁻¹', 'cyan'],
  'min_bbp700': ['Min Backscatter', 'm⁻¹sr⁻¹', 'cyan'],
  'min_backscatter': ['Min Backscatter', 'm⁻¹sr⁻¹', 'cyan'],

  // Depth 
  'depth': ['Depth', 'meters', 'gray'],
  'depth_m': ['Depth', 'meters', 'gray'],
  'depth m': ['Depth', 'meters', 'gray'],
  'pressure': ['Pressure', 'dbar', 'gray'],
  'pres': ['Pressure', 'dbar', 'gray'],
  'max_depth': ['Max Depth', 'meters', 'gray'],
  'min_depth': ['Min Depth', 'meters', 'gray'],
};



export default function SearchPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { querySessions, activeSessionData, status } = useSelector((state) => state.ocean);
  const { user } = useSelector((state) => state.auth);

  const activeData = activeSessionData;

  const formRef = useRef(null);
  const mapRef = useRef(null);
  const graphRef = useRef(null);
  const [queryValue, setQueryValue] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);

  const [animatedText, setAnimatedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (user && user.recentSearches) {
      setRecentSearches(user.recentSearches);
    }
  }, [user]);

  useEffect(() => {
    if (location.state && location.state.query) {
      const incomingQuery = location.state.query;
      setQueryValue(incomingQuery);
      handleSubmit(null, undefined, undefined, incomingQuery);

      window.history.replaceState({}, document.title);
    }

    if (location.state && location.state.focus) {
      setTimeout(() => {
        formRef.current?.querySelector('input[name="q"]')?.focus();
      }, 100);
    }
  }, [location.state]);

  const handleRemoveRecentSearch = async (e, queryToRemove) => {
    e.stopPropagation();
    const previousSearches = [...recentSearches];

    setRecentSearches(prev => prev.filter(item => item.query !== queryToRemove));

    try {
      await axios_Client.delete(`/user/recent-search/${encodeURIComponent(queryToRemove)}`);
    } catch (err) {
      console.error("Failed to remove recent search", err);
      setRecentSearches(previousSearches);
      toast.error("Failed to remove recent search");
    }
  };

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setQueryValue(transcript);
    }
  }, [transcript]);

  const handleMicClick = () => {
    if (!browserSupportsSpeechRecognition) {
      alert("Browser doesn't support speech recognition.");
      return;
    }

    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  const [show3D, setShow3D] = useState(false);
  const [threeDCenter, setThreeDCenter] = useState(null);
  const [threeDPoints, setThreeDPoints] = useState([]);

  const [parameters, setParameters] = useState([]);
  const [rows, setRows] = useState([]);
  const [activeFilters, setActiveFilters] = useState({});
  const [explain, setExplain] = useState('');
  const [sql, setSql] = useState('');

  const [parameterBounds, setParameterBounds] = useState({});
  const [valueFilters, setValueFilters] = useState({});

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveModalData, setSaveModalData] = useState(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('depth');
  const [availableTabs, setAvailableTabs] = useState([]);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportProgress, setReportProgress] = useState('');

  const [isUILoading, setIsUILoading] = useState(false);

  // AOS
  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100,
    });

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        formRef.current?.querySelector('input[name="q"]')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (activeData?.data?.type === 'plain_text' && activeData?.data?.text) {
      const fullText = activeData.data.text;
      const words = fullText.split(' ');
      setAnimatedText('');
      setIsTyping(true);

      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex < words.length) {
          setAnimatedText(prev => prev + (prev ? ' ' : '') + words[currentIndex]);
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 50);

      return () => clearInterval(typingInterval);
    }
  }, [activeData?.data?.type, activeData?.data?.text]);


  useEffect(() => {
    if (activeData) {
      applyResponseToState(activeData.data);
      setQueryValue(activeData.query);
    } else {
      if (querySessions.length === 0) {

      }
    }
  }, [activeData, querySessions.length]);


  useEffect(() => {
    const onQueryPoint = (event) => {
      const { query, lat, lon } = event.detail || {};
      if (query) setQueryValue(query);
      const fakeEvent = { preventDefault: () => { } };
      handleSubmit(fakeEvent, lat, lon);
    };
    window.addEventListener('query:point', onQueryPoint);
    return () => window.removeEventListener('query:point', onQueryPoint);
  }, []);

  const filteredRows = useMemo(() => {
    if (!rows || rows.length === 0) return [];
    return rows.filter(row => {
      return Object.entries(valueFilters).every(([key, { min, max }]) => {
        if (row[key] === undefined || row[key] === null) return true;

        const paramDef = parameters.find(p => p.key === key);
        if (paramDef && paramDef.type === 'date') {
          const rowVal = Date.parse(row[key]);
          if (isNaN(rowVal)) return true;
          return rowVal >= min && rowVal <= max;
        }

        const val = Number(row[key]);
        return val >= min && val <= max;
      });
    });
  }, [rows, valueFilters, parameters]);

  useEffect(() => {
    const onShow3D = (ev) => {
      const { center, rows: evRows } = ev.detail || {};
      const pts = (evRows && evRows.length) ? evRows : filteredRows;
      window.__CURRENT_OCEAN_ROWS__ = pts;
      setThreeDPoints(pts);
      setThreeDCenter(center || { lat: 5, lon: 75, zoom: 3 });
      setShow3D(true);
    };
    window.addEventListener('map:show3d', onShow3D);
    return () => window.removeEventListener('map:show3d', onShow3D);
  }, [filteredRows]);

  function applyResponseToState(resp) {
    let paramList = [];
    const bounds = {};
    const initValueFilters = {};

    if (resp.rows && resp.rows.length > 0) {
      const firstRow = resp.rows[0];

      Object.keys(firstRow).forEach((originalKey) => {
        const normalizedKey = originalKey.toLowerCase().trim();

        if (normalizedKey === 'value' && firstRow['sensor']) {
          const sensorType = firstRow['sensor'].toLowerCase().trim();
          if (PARAMETER_SCHEMA_MAP[sensorType]) {
            const [label, unit, color] = PARAMETER_SCHEMA_MAP[sensorType];
            paramList.push({ key: originalKey, label, unit, color, type: 'number' });
            return;
          }
        }

        if (PARAMETER_SCHEMA_MAP[normalizedKey] && !isNaN(Number(firstRow[originalKey]))) {
          const [label, unit, color] = PARAMETER_SCHEMA_MAP[normalizedKey];

          let type = 'number';
          if (['depth', 'depth_m', 'depth m', 'pressure', 'pres', 'max_depth', 'min_depth'].includes(normalizedKey)) {
            type = 'depth';
          }

          paramList.push({ key: originalKey, label, unit, color, type });
        }
      });


      const timeKey = Object.keys(firstRow).find(k => ['juld', 'time', 'date'].includes(k.toLowerCase()));
      if (timeKey) {
        const sampleVal = firstRow[timeKey];
        if (sampleVal && !isNaN(Date.parse(sampleVal))) {
          paramList.unshift({
            key: timeKey,
            label: 'Time / Date',
            unit: '',
            color: 'gray',
            type: 'date'
          });
        }
      }

      if (paramList.length === 0) {
        const fallbackKeys = ['max_temp', 'max_temperature', 'maximum_temperature', 'temp', 'temperature'];
        const foundKey = fallbackKeys.find(k => Object.keys(firstRow).some(rk => rk.toLowerCase() === k));

        if (foundKey) {
          const actualKey = Object.keys(firstRow).find(rk => rk.toLowerCase() === foundKey);
          paramList.push({ key: actualKey, label: 'Temperature', unit: '°C', color: 'red', type: 'number' });
        }
      }

      const hasNumericParam = paramList.some(p => p.type === 'number' || p.type === 'depth');
      if (!hasNumericParam) {
        const hasLat = Object.keys(firstRow).some(k => ['lat', 'latitude'].includes(k.toLowerCase()));
        const hasLon = Object.keys(firstRow).some(k => ['lon', 'long', 'lng', 'longitude'].includes(k.toLowerCase()));

        if (hasLat && hasLon) {
          paramList.push({
            key: 'location_point_viz',
            label: 'Observation Points',
            unit: '',
            color: 'orange',
            type: 'location'
          });
        }
      }

      paramList.forEach(param => {
        const key = param.key;
        let values = [];

        if (param.type === 'date') {
          values = resp.rows.map(r => r[key] ? Date.parse(r[key]) : null).filter(v => v !== null && !isNaN(v));
        } else {
          values = resp.rows.map(r => Number(r[key])).filter(v => !isNaN(v));
        }

        if (values.length > 0) {
          const min = Math.min(...values);
          const max = Math.max(...values);
          bounds[key] = { min, max };
          initValueFilters[key] = { min, max };
        }
      });

    } else {
      paramList = [{ key: 'max_temp', label: 'Max Temperature', unit: '°C', color: 'red', type: 'number' }];
    }

    setParameters(paramList);
    setRows(resp.rows || []);
    setExplain(resp.explain || '');
    setSql(resp.sql || '');
    setParameterBounds(bounds);
    setValueFilters(initValueFilters);

    const init = {};
    let firstParamKey = null;
    paramList.forEach((p, i) => {
      if (p.type === 'number' && !firstParamKey) firstParamKey = p.key;

      init[p.key] = (activeFilters && activeFilters[p.key]) ?? false;
    });

    if (!firstParamKey && paramList.length > 0) firstParamKey = paramList[0].key;

    // if (firstParamKey && Object.values(init).every(v => v === false)) {
    //   init[firstParamKey] = true;
    // }
    setActiveFilters(init);
    const defaultKeyToVisualize = firstParamKey || 'max_temp';

    dispatchMapUpdate(resp.rows || [], init, defaultKeyToVisualize, paramList, initValueFilters);

    window.__CURRENT_OCEAN_ROWS__ = resp.rows || [];
  }

  function dispatchMapUpdate(rowsPayload, activeFiltersPayload, paramKey, parametersPayload, valueFiltersPayload) {
    const detail = {
      rows: rowsPayload,
      activeFilters: activeFiltersPayload,
      paramKey,
      parameters: parametersPayload,
      valueFilters: valueFiltersPayload || valueFilters,
      timestamp: Date.now(),
    };
    window.dispatchEvent(new CustomEvent('ocean:update', { detail }));
  }

  function dispatchMapCenter(lat, lon, zoom) {
    window.dispatchEvent(new CustomEvent('map:center', { detail: { lat, lon, zoom } }));
  }

  function dispatchMapReset() {
    window.dispatchEvent(new CustomEvent('map:reset'));
  }

  function toggleFilter(key) {
    setActiveFilters((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      dispatchMapUpdate(filteredRows, next, key, parameters, valueFilters);
      return next;
    });
  }

  useEffect(() => {
    const activeKey = Object.keys(activeFilters).find(k => activeFilters[k]) || parameters[0]?.key;
    dispatchMapUpdate(filteredRows, activeFilters, activeKey, parameters, valueFilters);
  }, [filteredRows, activeFilters, parameters, valueFilters]);


  async function handleSubmit(e, overrideLat, overrideLon, overrideQuery) {
    if (e) e.preventDefault();
    setShowRecentSearches(false);
    setIsUILoading(true);

    const queryToUse = overrideQuery || queryValue;

    const minDelay = new Promise(resolve => setTimeout(resolve, 8000));
    const [resultAction] = await Promise.all([
      dispatch(fetchOceanData(queryToUse)),
      minDelay
    ]);

    setIsUILoading(false);

    if (fetchOceanData.fulfilled.match(resultAction)) {
      if (overrideLat !== undefined) {
        dispatchMapCenter(parseFloat(overrideLat), parseFloat(overrideLon), 8);
      }

      if (user) {
        setRecentSearches(prev => {
          const filtered = prev.filter(item => item.query !== queryToUse);
          return [{ query: queryToUse }, ...filtered].slice(0, 10);
        });
        axios_Client.post('/user/recent-search', { query: queryToUse }).catch(err => console.error("Failed to save search:", err));
      }
    } else {
      console.error('API request failed:', resultAction.payload);
    }
  }

  const handleSummaryComplete = (summary) => {
    if (activeSessionData?.id) {
      dispatch(updateSessionSummary({ id: activeSessionData.id, summary }));
    }
  };

  const handleQuerySelect = (query) => {
    setQueryValue(query);
    setShowRecentSearches(false);
  };

  const handleRefreshLive = () => {
    if (activeData?.query) {

      setQueryValue(activeData.query);
      handleSubmit(null, undefined, undefined, activeData.query);
    }
  };

  const handleSaveLocation = () => {
    if (!user) {
      toast.error("Please sign in to save locations.", { icon: '🔒' });
      return;
    }

    let lat, lon;
    if (activeData && activeData.data && activeData.data.rows && activeData.data.rows.length > 0) {
      lat = activeData.data.rows[0].lat;
      lon = activeData.data.rows[0].lon;
    } else if (threeDCenter) {
      lat = threeDCenter.lat;
      lon = threeDCenter.lon;
    }

    if (lat === undefined || lon === undefined) {
      toast.error("No location found to save. Please search for a location first.");
      return;
    }

    setSaveModalData({ lat, lon, name: '' });
    setIsSaveModalOpen(true);
  };

  const handleModalSave = async (data) => {
    try {
      await axios_Client.post('/user/saved-location', data);
      toast.success("Location saved successfully!");
    } catch (error) {
      console.error("Error saving location:", error);
      toast.error("Failed to save location.");
    }
  };

  const handleFullReportExport = async (options = { map: true, graph: true, summary: true, data: true }) => {
    if (availableTabs.length === 0) {
      toast.error("No charts available to export.");
      return;
    }

    setIsGeneratingReport(true);
    const originalTab = activeTab;
    const pdf = new jsPDF('l', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;

    try {
      let logoDataUrl = null;
      try {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = logo;
        });

        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 40;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 40, 40);
        logoDataUrl = canvas.toDataURL('image/png');
      } catch (error) {
        console.warn('Failed to load logo for PDF:', error);
      }

      const addHeader = (pdf, pageNum) => {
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
          pdf.addImage(logoDataUrl, 'PNG', margin, 8, 10, 10);
        } else {
          pdf.setFillColor(60, 128, 139);
          pdf.rect(margin, 8, 10, 10, 'F');
        }

        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(60, 128, 139);
        pdf.text("OceanIQ Report", margin + 15, 15);

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Generated: ${dateStr} at ${timeStr}`, margin + 15, 20);

        pdf.setFontSize(9);
        pdf.text(`Page ${pageNum}`, pageWidth - margin - 15, 15);

        pdf.setDrawColor(60, 128, 139);
        pdf.setLineWidth(0.5);
        pdf.line(margin, 23, pageWidth - margin, 23);

        return 28;
      };

      let pageNum = 1;
      let yPos = addHeader(pdf, pageNum);

      if (options.summary && activeData?.aiSummary) {
        yPos += 5;
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text("AI Analysis Summary", margin, yPos);
        yPos += 8;


        pdf.setFontSize(10);
        const summaryText = activeData.aiSummary.replace(/[*]/g, '');
        const lines = summaryText.split('\n');

        lines.forEach((line, index) => {
          const trimmedLine = line.trim();

          if (yPos > pageHeight - 20) {
            pdf.addPage();
            pageNum++;
            yPos = addHeader(pdf, pageNum);
            yPos += 5;
          }

          const isMarkdownHeading = /^#+\s+/.test(trimmedLine);
          const isHeading =
            isMarkdownHeading ||
            trimmedLine.endsWith(':') ||
            /^\d+\./.test(trimmedLine) ||
            (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length < 60 && trimmedLine.length > 0);

          if (isHeading && trimmedLine) {
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(40, 40, 40);

            const cleanHeading = trimmedLine.replace(/^#+\s+/, '');
            const splitHeading = pdf.splitTextToSize(cleanHeading, pageWidth - (margin * 2));

            splitHeading.forEach(headingLine => {
              if (yPos > pageHeight - 20) {
                pdf.addPage();
                pageNum++;
                yPos = addHeader(pdf, pageNum);
                yPos += 5;
              }
              pdf.text(headingLine, margin, yPos);
              yPos += 6;
            });
          } else if (trimmedLine) {
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(60, 60, 60);
            const splitText = pdf.splitTextToSize(trimmedLine, pageWidth - (margin * 2));
            splitText.forEach(textLine => {
              if (yPos > pageHeight - 20) {
                pdf.addPage();
                pageNum++;
                yPos = addHeader(pdf, pageNum);
                yPos += 5;
              }
              pdf.text(textLine, margin, yPos);
              yPos += 5;
            });
          } else {
            yPos += 3;
          }
        });

        pdf.addPage();
        pageNum++;
        yPos = addHeader(pdf, pageNum);
      }

      for (let i = 0; i < availableTabs.length; i++) {
        const tab = availableTabs[i];
        setReportProgress(`Capturing ${tab.replace('-', ' ').toUpperCase()}...`);
        setActiveTab(tab);

        window.dispatchEvent(new Event('resize'));
        await new Promise(resolve => setTimeout(resolve, 2000));

        const element = graphRef.current;
        if (element) {
          const imgData = await toPng(element, {
            cacheBust: true,
            pixelRatio: 2,
            backgroundColor: '#ffffff',
            skipFonts: true
          });

          const imgProps = pdf.getImageProperties(imgData);
          const availableWidth = pageWidth - (margin * 2);
          const availableHeight = pageHeight - yPos - 20;

          const ratio = Math.min(availableWidth / imgProps.width, availableHeight / imgProps.height);
          const finalWidth = imgProps.width * ratio;
          const finalHeight = imgProps.height * ratio;

          if (yPos + finalHeight > pageHeight - 15) {
            pdf.addPage();
            pageNum++;
            yPos = addHeader(pdf, pageNum);
          }

          yPos += 5;
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(60, 128, 139);
          pdf.text(tab.replace('-', ' ').toUpperCase(), margin, yPos);
          yPos += 8;

          pdf.addImage(imgData, 'PNG', margin, yPos, finalWidth, finalHeight);

          if (i < availableTabs.length - 1) {
            pdf.addPage();
            pageNum++;
            yPos = addHeader(pdf, pageNum);
          }
        }
      }

      if (options.data && rows && rows.length > 0) {
        pdf.addPage();
        pageNum++;
        yPos = addHeader(pdf, pageNum);

        yPos += 5;
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(60, 128, 139);
        pdf.text("Raw Data", margin, yPos);
        yPos += 8;

        const headers = Object.keys(rows[0]);
        const dataRows = rows.map(row => Object.values(row));

        autoTable(pdf, {
          head: [headers],
          body: dataRows,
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
              addHeader(pdf, pageNum);
            }
          }
        });
      }

      pdf.save('OceanIQ_Full_Report.pdf');
      toast.success("Full report generated successfully!");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to generate report.");
    } finally {
      setActiveTab(originalTab);
      setIsGeneratingReport(false);
      setReportProgress('');
    }
  };


  return (
    <div className="flex h-screen bg-[#E8F1F2] font-sans overflow-hidden">
      <LocationSaveModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleModalSave}
        initialData={saveModalData}
        mode="save"
      />

      {isGeneratingReport && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-white">
          <div className="loading loading-spinner loading-lg text-[#3C808B] mb-4"></div>
          <h2 className="text-2xl font-bold mb-2">Generating Full Report</h2>
          <p className="text-gray-300 animate-pulse">{reportProgress}</p>
          <p className="text-sm text-gray-500 mt-4">Please do not close this window...</p>
        </div>
      )}

      <HistorySidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="flex-1 flex flex-col h-full overflow-y-auto relative transition-all duration-300">

        <div className={`p-4 lg:p-6 flex items-center justify-between bg-[#E8F1F2] z-50 ${!activeData ? 'sticky top-0' : ''}`}>

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`
              p-2 bg-white rounded-lg shadow-sm text-gray-600 hover:text-[#3C808B] transition-all mr-12
              ${isSidebarOpen ? 'lg:hidden' : 'block'}
            `}
            title="Open Sidebar"
          >
            <PanelLeftOpen className="w-6 h-6" />
          </button>

          <form ref={formRef} onSubmit={handleSubmit} className="flex-1 max-w-3xl mx-auto relative">
            <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-lg border-2 border-[#3C808B]/20 px-6 py-3 flex items-center gap-4 hover:shadow-xl transition-shadow duration-300">
              <Search className="w-5 h-5 text-[#3C808B]" />
              <input
                type="text"
                name="q"
                value={queryValue}
                onChange={(e) => setQueryValue(e.target.value)}
                onFocus={() => setShowRecentSearches(true)}
                onBlur={() => setTimeout(() => setShowRecentSearches(false), 200)}
                placeholder="Search ocean data..."
                className="flex-1 text-gray-800 text-base placeholder-gray-400 outline-none bg-transparent font-medium"
                autoComplete="off"
              />
              <input type="hidden" name="p0" value={200} />
              <input type="hidden" name="p1" value={-36} />
              <input type="hidden" name="p2" value={-34} />
              <input type="hidden" name="p3" value={10} />

              <div className="hidden md:flex items-center gap-1 px-2 py-1 bg-gray-100 border border-gray-200 rounded-md text-xs font-medium text-gray-400 mr-2 select-none pointer-events-none">
                <span className="text-xs">Ctrl</span>
                <span>K</span>
              </div>

              <button
                type="button"
                className={`p-2 rounded-full transition-colors ${listening ? 'bg-red-100 text-red-500 animate-pulse' : 'hover:bg-gray-100 text-gray-400'}`}
                onClick={handleMicClick}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                type="button"
                className="p-2 rounded-full hover:bg-yellow-50 text-gray-400 hover:text-yellow-500 transition-colors"
                onClick={handleSaveLocation}
                title="Save this location"
              >
                <Star className="w-5 h-5" />
              </button>

              <div className="h-6 w-px bg-gray-200 mx-1"></div>

              <button
                type="button"
                className="p-2 rounded-full hover:bg-[#3C808B]/10 text-gray-400 hover:text-[#3C808B] transition-colors"
                onClick={() => setIsDownloadModalOpen(true)}
                title="Download Report"
                disabled={!activeData}
              >
                <Download className="w-5 h-5" />
              </button>
            </div>

            {showRecentSearches && recentSearches.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="py-2">
                  <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Recent Searches
                  </div>
                  {recentSearches.map((item, index) => (
                    <div
                      key={index}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleQuerySelect(item.query);
                      }}
                      className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer group transition-colors"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Clock className="w-4 h-4 text-gray-400 group-hover:text-[#3C808B] transition-colors flex-shrink-0" />
                        <span className="text-gray-700 font-medium truncate group-hover:text-gray-900">
                          {item.query}
                        </span>
                      </div>
                      <button
                        onClick={(e) => handleRemoveRecentSearch(e, item.query)}
                        className="p-1 rounded-full hover:bg-gray-200 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                        title="Remove from history"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>

          <div className="flex items-center gap-3 ml-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3C808B] to-[#2a5f68] flex items-center justify-center text-white font-bold shadow-md overflow-hidden border-2 border-white">
              {user?.profile_pic_url ? (
                <img src={user.profile_pic_url} alt="User" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
          </div>
        </div>

        <div className={`px-4 lg:px-8 pb-4 bg-[#E8F1F2] z-10 flex justify-center ${!activeData ? 'sticky top-[88px]' : ''}`}>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {["Global Temperature", "Indian Ocean Salinity", "Gulf Stream", "Chlorophyll Analysis"].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => setQueryValue(chip)}
                className="px-3 py-1 bg-white/60 hover:bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600 hover:text-[#3C808B] transition-all whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 lg:px-8 pb-8 max-w-[1600px] mx-auto w-full">

          <div className="mb-8" data-aos="fade">
            <div className="h-0.5 bg-gradient-to-r from-transparent via-[#3C808B]/40 to-transparent rounded-full"></div>
          </div>

          {isUILoading || status === 'loading' ? (
            <div className="w-full h-full flex items-center justify-center">
              <SearchLoading />
            </div>
          ) : !activeData ? (
            <SearchEmptyState onQuerySelect={handleQuerySelect} />
          ) : activeData.data?.type === 'plain_text' ? (
            <div className="w-full max-w-4xl mx-auto mt-12">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#E8F1F2] via-white to-[#F0F8F9] rounded-3xl shadow-2xl border border-[#3C808B]/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#3C808B]/10 to-transparent rounded-full blur-3xl -z-0"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-teal-400/10 to-transparent rounded-full blur-2xl -z-0"></div>

                <div className="relative z-10 p-8 md:p-10">
                  <div className="flex items-center gap-3 mb-6 bg-white px-4 py-3 rounded-xl">
                    <img src={logo} alt="Ocean IQ" className="w-10 h-10" />
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                      OCEAN<span className="text-[#3C808B]">IQ</span> Answer
                    </h3>
                  </div>

                  <div className="mb-8 bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-[#3C808B]/10 shadow-sm">
                    <div className="text-gray-800 text-base leading-relaxed space-y-3">
                      {animatedText.split(/\. (?=[A-Z])/).filter(sentence => sentence.trim()).map((sentence, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span className="inline-block w-2 h-2 bg-[#3C808B] rounded-full mt-2 flex-shrink-0"></span>
                          <p className="flex-1 font-medium">
                            {sentence.trim()}{sentence.trim().endsWith('.') ? '' : '.'}
                          </p>
                        </div>
                      ))}
                      {isTyping && <span className="inline-block w-1 h-5 bg-[#3C808B] ml-1 animate-pulse"></span>}
                    </div>
                  </div>

                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#3C808B]/20"></div>
                    </div>
                    <div className="relative flex justify-center items-center gap-3">
                      <img src={logo} alt="Ocean IQ" className="w-6 h-6" />
                      <span className="px-3 text-base font-bold text-[#3C808B] bg-gradient-to-r from-[#E8F1F2] via-white to-[#F0F8F9]">
                        Visualize Data - Try This
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      "Show temperature data near the Indian Ocean",
                      "What's the salinity distribution in the Arabian Sea?",
                      "Display chlorophyll levels in the Bay of Bengal",
                      "Show me ARGO float positions in the region"
                    ].map((example, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setQueryValue(example);
                          handleSubmit(null, undefined, undefined, example);
                        }}
                        className="group relative text-left px-5 py-4 bg-white hover:bg-[#E8F1F2] rounded-xl text-sm font-medium text-gray-700 hover:text-[#3C808B] transition-all duration-200 border-2 border-[#3C808B]/20 hover:border-[#3C808B] shadow-sm hover:shadow-md"
                      >
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-[#3C808B] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          <span className="line-clamp-2">{example}</span>
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                    <span className="inline-block w-2 h-2 bg-[#3C808B] rounded-full animate-pulse"></span>
                    <span className="font-medium">Ocean IQ provides insights on ocean data, ARGO floats, temperature, salinity, and BGC sensors</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (!activeData.data?.rows || activeData.data.rows.length === 0) ? (
            <div className="w-full max-w-3xl mx-auto mt-12">
              <div className="bg-gradient-to-br from-blue-50 to-gray-50 rounded-2xl p-8 border-2 border-blue-100 shadow-lg" data-aos="fade-up">
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-br from-[#3C808B] to-blue-500 p-3 rounded-xl shadow-md flex-shrink-0">
                    <Search className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-3">
                      Data Not Available
                    </h3>
                    <div className="bg-white/70 rounded-lg p-4 mb-4 border border-blue-100">
                      <p className="text-gray-700 leading-relaxed">
                        Data for this particular query is not available. This includes cases where the data is out of our range (2003 to present) or outside our covered region.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="inline-block w-2 h-2 bg-[#3C808B] rounded-full"></span>
                      <span>Please ensure your query falls within the years 2003–Present and targets supported ocean regions.</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-blue-200">
                  <p className="text-sm font-medium text-gray-700 mb-3">You can try adjusting your search:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[
                      "Show temperature data for 2024",
                      "Salinity in the Indian Ocean",
                      "Argo floats near Madagascar",
                      "Recent chlorophyll levels"
                    ].map((example, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setQueryValue(example);
                          handleSubmit(null, undefined, undefined, example);
                        }}
                        className="text-left px-4 py-2 bg-white hover:bg-blue-50 rounded-lg text-sm text-gray-700 hover:text-[#3C808B] transition-all border border-blue-100 hover:border-[#3C808B] hover:shadow-md"
                      >
                        "{example}"
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-9 flex flex-col gap-6">

                <div data-aos="fade-down">
                  <div className="bg-gradient-to-r from-[#3C808B]/5 to-transparent rounded-2xl p-6 border-l-4 border-[#3C808B] mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-2 rounded-lg shadow-md">
                        <Mic className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">AI Ocean Analysis</h2>
                      <div className="h-1 flex-1 bg-gradient-to-r from-[#3C808B] to-transparent rounded"></div>
                    </div>
                    <p className="text-gray-600 ml-14 flex items-center gap-2">
                      <span className="text-[#3C808B] font-semibold">•</span>
                      AI-generated insights and summary of the ocean data
                    </p>
                  </div>
                  <AISummary
                    data={filteredRows}
                    userQuery={activeData.query}
                    existingSummary={activeData.aiSummary}
                    onSummaryComplete={handleSummaryComplete}
                  />
                </div>

                <div className="bg-gradient-to-r from-[#3C808B]/5 to-transparent rounded-2xl p-6 border-l-4 border-[#3C808B]" data-aos="fade-right">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-2 rounded-lg shadow-md">
                      <Globe className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Interactive Ocean Map</h2>
                    <div className="h-1 flex-1 bg-gradient-to-r from-[#3C808B] to-transparent rounded"></div>
                  </div>
                  <p className="text-gray-600 ml-14 flex items-center gap-2">
                    <span className="text-[#3C808B] font-semibold">•</span>
                    Switch between 2D and 3D views • Visualize ocean data with dynamic filtering
                  </p>
                </div>

                <div className="animate-in fade-in zoom-in-95 duration-500">
                  {show3D ? (
                    <Map3D
                      center={threeDCenter}
                      points={threeDPoints}
                      parameters={parameters}
                      activeFilters={activeFilters}
                      onClose={() => setShow3D(false)}
                    />
                  ) : (
                    <div ref={mapRef} className="w-full h-[500px] bg-white rounded-xl overflow-hidden shadow-md border border-gray-200 relative">
                      <Map2D />
                    </div>
                  )}
                </div>

                <div className="mt-8 bg-gradient-to-r from-[#3C808B]/5 to-transparent rounded-2xl p-6 border-l-4 border-[#3C808B]">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-2 rounded-lg shadow-md">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Data Visualization & Trends</h2>
                    <div className="h-1 flex-1 bg-gradient-to-r from-[#3C808B] to-transparent rounded"></div>
                  </div>
                  <p className="text-gray-600 ml-14 flex items-center gap-2">
                    <span className="text-[#3C808B] font-semibold">•</span>
                    Explore interactive charts, depth profiles, and time series analysis
                  </p>
                </div>

                {filteredRows.length > 0 ? (
                  <>
                    <div ref={graphRef}>
                      <DataVisualization
                        points={filteredRows}
                        activeFilters={activeFilters}
                        parameters={parameters}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                        onTabsAvailable={setAvailableTabs}
                        toggleFilter={toggleFilter}
                      />
                    </div>
                    <div>
                      <SummarySection
                        points={filteredRows}
                        stats={activeData?.stats}
                        timestamp={activeData?.timestamp}
                        onRefresh={handleRefreshLive}
                      />
                    </div>
                  </>
                ) : (
                  <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-gray-200">
                    <p>No data points available for visualization with current filters.</p>
                  </div>
                )}
              </div>

              <div className="col-span-12 lg:col-span-3" data-aos="fade-left">
                <FilterPage
                  parameters={parameters}
                  activeFilters={activeFilters}
                  toggleFilter={toggleFilter}
                  setMapCenter={dispatchMapCenter}
                  resetMap={dispatchMapReset}
                  parameterBounds={parameterBounds}
                  valueFilters={valueFilters}
                  setValueFilters={setValueFilters}
                />
              </div>
            </div>
          )}
        </div>
      </div >

      < DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)
        }
        refs={{ map: mapRef, graph: graphRef }}
        data={filteredRows}
        summary={activeData?.aiSummary}
        onFullReport={handleFullReportExport}
      />
    </div >
  );
}
