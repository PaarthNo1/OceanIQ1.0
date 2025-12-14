import React, { useState, useEffect } from 'react';
import { Loader2, Check, Circle, Brain, FileText, Server, Code, Database } from 'lucide-react';
import logo from "../Assets/Oceanlogo2.svg";

const LOADING_STEPS = [
    { text: "Analyzing query with RAG...", icon: Brain },
    { text: "Fetching metadata...", icon: FileText },
    { text: "Processing context with LLM...", icon: Server },
    { text: "Generating SQL query...", icon: Code },
    { text: "Executing query on PostgreSQL...", icon: Database },
    { text: "Preparing visualization...", icon: Loader2 }
];

const SearchLoading = () => {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => {
                if (prev < LOADING_STEPS.length - 1) {
                    return prev + 1;
                }
                return prev;
            });
        }, 2000); 

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-[60vh] w-full max-w-2xl mx-auto p-8">
            
            <div className="mb-12 flex flex-col items-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-[#3C808B]/20 rounded-full blur-xl animate-pulse"></div>
                    <img
                        src={logo}
                        alt="OceanIQ"
                        className="w-16 h-16 relative z-10 object-contain"
                    />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-gray-800 tracking-tight">Processing Request</h2>
            </div>

            <div className="w-full max-w-md relative">
                
                <div className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-gray-100"></div>

                <div className="space-y-8 relative">
                    {LOADING_STEPS.map((step, index) => {
                        const isActive = index === currentStep;
                        const isCompleted = index < currentStep;
                        const isPending = index > currentStep;

                        return (
                            <div key={index} className="flex items-center gap-4 group">
                                
                                <div className={`
                                    relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-300 bg-white
                                    ${isCompleted
                                        ? 'border-[#3C808B] text-[#3C808B]'
                                        : isActive
                                            ? 'border-[#3C808B] text-[#3C808B]'
                                            : 'border-gray-200 text-gray-300'
                                    }
                                `}>
                                    {isCompleted ? (
                                        <Check className="w-4 h-4 stroke-[3]" />
                                    ) : isActive ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-gray-200" />
                                    )}
                                </div>

                                <div className="flex-1 flex items-center justify-between">
                                    <p className={`
                                        text-sm font-medium transition-colors duration-300
                                        ${isActive ? 'text-gray-900' : isCompleted ? 'text-gray-700' : 'text-gray-400'}
                                    `}>
                                        {step.text}
                                    </p>

                                    <step.icon className={`
                                        w-4 h-4 transition-colors duration-300
                                        ${isActive ? 'text-[#3C808B]' : 'text-gray-300'}
                                    `} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SearchLoading;
