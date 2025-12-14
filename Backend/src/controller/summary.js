const { GoogleGenAI } = require("@google/genai");

const getSummary = async (req, res) => {
    try {
        const { data, userQuery } = req.body;

        if (!data) {
            return res.status(400).json({ message: "Data is required" });
        }

        console.log("API Key:", process.env.GEMINI_API_KEY);
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        let processedData = data;
        if (data && data.rows && Array.isArray(data.rows) && data.rows.length > 200) {
            console.log(`Truncating data from ${data.rows.length} to 200 items.`);
            processedData = { ...data, rows: data.rows.slice(0, 200) };
        } else if (Array.isArray(data) && data.length > 200) {
            console.log(`Truncating data array from ${data.length} to 200 items.`);
            processedData = data.slice(0, 200);
        }

        const dataString = JSON.stringify(processedData);

        let detectedLanguage = "en";
        let languageName = "English";

        if (userQuery) {
            const languageDetectionPrompt = `Detect the language of the following query and respond ONLY with a JSON object in this format: {"code": "language_code", "name": "Language Name"}. Examples: {"code": "es", "name": "Spanish"}, {"code": "en", "name": "English"}, or {"code": "hi-en", "name": "Hinglish"}. Use "Hinglish" if the query is Hindi written in English script.

Query: "${userQuery}"

Response:`;

            const langResponse = await ai.models.generateContent({
                model: "gemini-2.5-pro",
                contents: languageDetectionPrompt,
            });

            try {
                const langText = langResponse.candidates[0].content.parts[0].text.trim();
                const jsonMatch = langText.match(/\{[^}]+\}/);
                if (jsonMatch) {
                    const langData = JSON.parse(jsonMatch[0]);
                    detectedLanguage = langData.code || "en";
                    languageName = langData.name || "English";
                }
            } catch (parseError) {
                console.error("Error parsing language detection:", parseError);
            }
        }

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        res.write(`data: ${JSON.stringify({ language: detectedLanguage, languageName })}\n\n`);

        let summaryPrompt = `Role: You are an expert oceanographic data analyst. Your goal is to provide a COMPREHENSIVE, DETAILED analysis of the provided data, answering the user's question with depth and scientific insight.

Data: ${dataString}

User Question: "${userQuery || 'Provide a general summary of this data.'}"

Instructions:
1. **TRUST THE DATA CONTEXT**: 
   - **Crucial**: Assume the provided 'Data' IS the exact search result for the 'User Question'. 
   - If the user asks "How many floats in Indian Ocean?" and the data is {"num_floats": 102}, the answer IS "There are **102** floats in the Indian Ocean."
   - Do not be skeptical. Use the data numbers directly to answer the question.

2. **Tone & Phrasing (IMPORTANT)**:
   - **Avoid** phrases like "Based on the provided data..." or "The dataset contains...".
   - **Use authoritative, natural language**. Examples:
     - "Our latest data shows..."
     - "Analysis indicates..."
     - "The measurements reveal..."
   - Make the user feel this is a real-time, intelligent system response.

3. **Analyze Intent**: Determine if the user is asking a specific question or a general overview.

4. **LENGTH & DEPTH REQUIREMENTS**:
   - Provide AT LEAST 3-4 substantial paragraphs of analysis
   - Include specific data points, ranges, and measurements
   - Cite specific float IDs, depths, dates, or locations when relevant
   - Provide detailed explanations, not just brief statements

5. **Scenario A: Specific Question**:
   - Answer the question **IMMEDIATELY and DIRECTLY** at the very top with the key number/answer in **BOLD**.
   - **For Trajectory/Movement Queries**: 
     - **First**: Summarize the path (Direction, Dates, Distance, Duration).
     - **Second**: Describe any interesting patterns or characteristics in the movement.
     - **Third**: Append "**Detailed Trajectory Data**" section with bulleted list of coordinates.
   - **For Counting/Statistical Queries**:
     - State the count/statistic prominently in **BOLD**
     - Break down the data by regions, time periods, or other relevant categories
     - Highlight any notable patterns or outliers
   - **Then provide detailed context**:
     - What does this number mean oceanographically?
     - Are there regional variations? Describe them with specific examples.
     - Are there temporal patterns? Describe with date ranges.
     - What are the depth profiles like? Give specific depth ranges and values.
     - Identify any anomalies or exceptional cases with their IDs/locations.

6. **Scenario B: Broad/General Request**:
   Provide a COMPREHENSIVE structured summary with multiple paragraphs covering:
   
   **A. Overview & Statistics** (1-2 paragraphs):
   - Data range (min/max values with units)
   - Spatial coverage (regions, lat/lon ranges)
   - Temporal coverage (date ranges)
   - Number of measurements/floats/cycles
   
   **B. Regional Characteristics** (2-3 paragraphs):
   - Identify distinct regions and their characteristics
   - Cite specific float IDs and their measurements
   - Describe spatial gradients or patterns
   - Highlight northern vs southern, coastal vs offshore, or other regional differences
   
   **C. Depth Profiles & Vertical Structure** (1-2 paragraphs):
   - Describe how values change with depth
   - Mention surface values vs deep values
   - Identify thermoclines, haloclines, or other vertical features
   
   **D. Temporal Patterns** (if time data available, 1 paragraph):
   - Seasonal variations
   - Long-term trends
   - Recent changes
   
   **E. Anomalies & Notable Cases** (1 paragraph):
   - Identify outliers with specific IDs/values
   - Explain possible causes (measurement error, physical phenomena, etc.)
   
   **F. Oceanographic Interpretation** (1-2 paragraphs):
   - Physical processes driving observed patterns
   - Marine ecosystem implications
   - Climate/circulation context
   
7. **Formatting**:
   - Use **BOLD** for key numbers, float IDs, and important findings
   - Use Markdown headers (##, ###) to organize sections
   - Use bullet points for lists
   - Keep paragraphs substantive (4-6 sentences each)

8. **Language**: 
   - If the detected language is "Hinglish" (code "hi-en"), write the response in a natural mix of Hindi and English (Hinglish), exactly as a native bilingual speaker would text (e.g., "Haan, data ke hisaab se float active hai...").
   - Otherwise, write the ENTIRE response in ${languageName}.

REMEMBER: The user wants a DETAILED, COMPREHENSIVE analysis. Don't be brief. Provide rich, insightful content with specific examples from the data.
`;

        const response = await ai.models.generateContentStream({
            model: "gemini-2.5-pro",
            contents: summaryPrompt,
        });

        // Stream summary
        for await (const chunk of response) {
            const text = chunk.candidates[0].content.parts[0].text;
            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }

        // Send completion signal
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();

    } catch (error) {
        console.error("Error generating summary:", error);
        res.status(500).json({ message: "Failed to generate summary", error: error.message });
    }
};

const getComparisonSummary = async (req, res) => {
    try {
        const { data } = req.body;

        if (!data) {
            return res.status(400).json({ message: "Data is required" });
        }

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const dataString = JSON.stringify(data).substring(0, 15000);

        const prompt = `
        You are an expert oceanographer and scientific data analyst. Analyze the following comparison dataset between two ocean regions and generate a highly insightful, user-friendly summary based on all available visual analyses.

Data: ${dataString}

Your response must be structured into the following sections:

1️⃣ Executive Summary
• A short, impactful explanation of the key differences between the two regions.
• Clearly state which region exhibits higher or lower salinity and how substantial the difference is.

2️⃣ Statistical Comparison (Based on Tables & Boxplots)
• Central Tendency:
  – Compare means and medians with exact values.
• Variability:
  – Compare interquartile range (IQR) and spread.
• Extremes:
  – Highlight differences in min/max values and mention presence of outliers.
• Provide a short interpretation of what the boxplot shapes indicate about each region.

3️⃣ Spatial Interpretation (Based on Map View & Heat Differences)
• Compare spatial patterns of salinity distribution in each region.
• Comment on identifiable hotspots, gradients, and coverage area differences.
• Mention coastal influence, river discharge, and offshore differences.

4️⃣ Latitudinal Correlation Analysis (Correlation vs Latitude Graph)
• Describe how salinity changes with latitude in both regions.
• Mention gradient strength (steep vs weak).
• Highlight latitude where both regions show similar values or where divergence increases.

5️⃣ Temporal Trends (Time Series Analysis)
• Compare seasonal/temporal shifts in salinity.
• Identify months or periods of highest difference.
• Mention stability vs fluctuations in each region.

6️⃣ Anomalies & Data Notes
• Identify any suspicious values (e.g., very low salinity points).
• Clarify whether these are likely land contamination, measurement noise, or true physical anomalies.
• Explain their potential impact on interpretation.

7️⃣ Oceanographic Interpretation & Real-World Implications
Provide **scientific meaning** behind differences:
• Climate drivers: monsoon, evaporation, river discharge, stratification.
• Circulation influence: currents, upwelling, basin characteristics.
• Possible ecosystem impacts: species distribution, productivity, mixing.

8️⃣ Plain-Language Insight (for Non-Scientists)
• Provide a simple, 3–4 line explanation any user can understand.
• Avoid jargon — helpful for UI display.

Formatting Rules:
• Use clean Markdown.
• Use bold text to highlight critical comparisons.
• Include short bullet lists for clarity.
• Avoid code blocks or raw JSON in output.
        `;

                    res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const response = await ai.models.generateContentStream({
            model: "gemini-2.5-pro",
            contents: prompt,
        });

        for await (const chunk of response) {
            const text = chunk.candidates[0].content.parts[0].text;
            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }

        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();

    } catch (error) {
        console.error("Error generating comparison summary:", error);
        res.status(500).json({ message: "Failed to generate summary", error: error.message });
    }
};

module.exports = { getSummary, getComparisonSummary };
