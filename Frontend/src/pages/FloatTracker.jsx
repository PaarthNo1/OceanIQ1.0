import React, { useState, useEffect } from 'react';
import FloatMap from '../component/FloatMap';
import FloatSidebar from '../component/FloatSidebar';
import { useNavigate } from 'react-router';
import axios from 'axios';



const FloatTracker = () => {
    const navigate = useNavigate();
    const [floats, setFloats] = useState([]);
    const [selectedFloat, setSelectedFloat] = useState(null);
    const [sidebarState, setSidebarState] = useState('global');
    const [stats, setStats] = useState({ active: 0, inactive: 0 });
    const [activeFilter, setActiveFilter] = useState('all');
    const [showTrajectory, setShowTrajectory] = useState(true);
    const [dateFilter, setDateFilter] = useState({ startDate: null, endDate: null });
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [isFindingNearest, setIsFindingNearest] = useState(false);
    const [nearestFloats, setNearestFloats] = useState([]);
    const [radarSearchCenter, setRadarSearchCenter] = useState(null);
    const [radarSearchRadius, setRadarSearchRadius] = useState(0);
    const [nearestFloatsFilter, setNearestFloatsFilter] = useState('all');

    useEffect(() => {
        const fetchFloats = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_PYTHON_API_URL}/floats/summary`, { withCredentials: true });
                const data = response.data;
                console.log("Fetched floats:", data);

                const mappedFloats = data.map(f => ({
                    id: f.float_id,
                    lat: f.last_lat,
                    lon: f.last_lon,
                    status: f.status,
                    last_update: f.last_profile_date,
                    program_name: 'Argo',
                    country: 'Unknown',
                    deployment_date: 'Unknown',
                    age_days: 0,
                    trajectory: []
                }));

                setFloats(mappedFloats);

                const active = mappedFloats.filter(f => f.status === 'Active').length;
                setStats({ active, inactive: mappedFloats.length - active });

            } catch (error) {
                console.error("Error fetching floats:", error);

            }
        };

        fetchFloats();
    }, []);

    const handleFloatSelect = async (float) => {
        try {
            setIsLoadingDetails(true);
            console.log('Fetching details for', float.id);
            const response = await axios.get(`${import.meta.env.VITE_PYTHON_API_URL}/float_fullinfo/${float.id}`, { withCredentials: true });
            const details = response.data;


            const enrichedFloat = {
                ...float,
                ...details,
                lat: Number(details.current_location.split(',')[0]),
                lon: Number(details.current_location.split(',')[1]),
                trajectory: details.previous_locations.map(loc => ({
                    lat: loc.lat,
                    lon: loc.lon,
                    date: loc.date
                }))
            };
            console.log(enrichedFloat);

            setSelectedFloat(enrichedFloat);
            setSidebarState('details');
        } catch (error) {
            console.error("Error fetching float details:", error);
            alert("Failed to load float details.");
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const handleSearch = (id) => {
        const found = floats.find(f => f.id.includes(id));
        if (found) {
            handleFloatSelect(found);
        } else {
            console.log(`Float ${id} not found locally, attempting remote fetch...`);
            handleFloatSelect({ id: id });
        }
    };

    const handleAnalyze = (float) => {
        const floatId = float.float_id || float.id;
        navigate('/search', {
            state: {
                query: `Float ${floatId}`
            }
        });
    };

    const handleRadarSearch = async (center, radiusKm) => {
        setIsFindingNearest(true);
        setRadarSearchCenter(center);
        setRadarSearchRadius(radiusKm);
        setNearestFloats([]);

        try {
            const response = await axios.post(`${import.meta.env.VITE_PYTHON_API_URL}/nearest_floats`, { withCredentials: true }, {
                lat: center.lat,
                lon: center.lon,
                radius_km: radiusKm,
                top_k: 100
            });

            const results = response.data;

            const mappedResults = results.map(f => ({
                ...f,
                id: f.float_id,
                lat: f.latitude,
                lon: f.longitude,
                status: f.status ? f.status.charAt(0).toUpperCase() + f.status.slice(1) : 'Unknown'
            }));

            setNearestFloats(mappedResults);

            if (mappedResults.length > 0) {
            } else {
                alert('No floats found in this area.');
            }
        } catch (error) {
            console.error("Error searching nearest floats:", error);
            alert("Failed to search for nearest floats.");
        } finally {
            setIsFindingNearest(false);
        }
    };

    const filteredFloats = floats.filter(float => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'active') return float.status?.toLowerCase() === 'active';
        if (activeFilter === 'inactive') return float.status?.toLowerCase() !== 'active';
        return true;
    });

    return (
        <div className="w-full h-[calc(100vh-0px)] relative bg-[#0B1120] overflow-hidden">
            <FloatMap
                floats={filteredFloats}
                selectedFloat={selectedFloat}
                onFloatSelect={handleFloatSelect}
                onRadarSearch={handleRadarSearch}
                showTrajectory={showTrajectory}
                dateFilter={dateFilter}
                isFindingNearest={isFindingNearest}
                nearestFloats={nearestFloats}
                radarCenter={radarSearchCenter}
                radarRadius={radarSearchRadius}
                isLoadingDetails={isLoadingDetails}
                nearestFloatsFilter={nearestFloatsFilter}
            />

            <FloatSidebar
                state={sidebarState}
                stats={stats}
                selectedFloat={selectedFloat}
                onSearch={handleSearch}
                onBackToGlobal={() => {
                    setSelectedFloat(null);
                    setSidebarState('global');
                }}
                onAnalyze={handleAnalyze}
                onRadarSearch={handleRadarSearch}
                onClearNearestFloats={() => {
                    setNearestFloats([]);
                    setRadarSearchCenter(null);
                    setRadarSearchRadius(0);
                }}
                onNearestFloatsFilterChange={setNearestFloatsFilter}
                floats={floats}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                showTrajectory={showTrajectory}
                onToggleTrajectory={setShowTrajectory}
                isLoading={isLoadingDetails}
                isFindingNearest={isFindingNearest}
                nearestFloats={nearestFloats}
            />
        </div>
    );
};

export default FloatTracker;
