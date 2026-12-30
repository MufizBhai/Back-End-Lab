
const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Analyze URL recursively
function analyzeURL(input, depth = 0) {
    try {
        const url = new URL(input);

        const result = {
            originalURL: input,
            protocol: url.protocol,
            username: url.username,
            password: url.password,
            hostname: url.hostname,
            port: url.port || "Default",
            host: url.host,
            origin: url.origin,
            pathname: url.pathname,
            pathParts: url.pathname.split("/").filter(Boolean),
            search: url.search,
            queryParameters: {},
            hash: url.hash
        };

        // Extract all query parameters
        for (const [key, value] of url.searchParams) {
            if (key in result.queryParameters) {
                if (!Array.isArray(result.queryParameters[key])) {
                    result.queryParameters[key] = [
                        result.queryParameters[key]
                    ];
                }
                result.queryParameters[key].push(value);
            } else {
                result.queryParameters[key] = value;
            }
        }

        // Analyze nested URLs
        if (depth < 5) {
            for (const key of Object.keys(result.queryParameters)) {
                const value = result.queryParameters[key];

                if (
                    typeof value === "string" &&
                    /^https?:\/\//i.test(value)
                ) {
                    result.queryParameters[key] = {
                        value: value,
                        nestedURL: analyzeURL(value, depth + 1)
                    };
                }
            }
        }

        return result;

    } catch (error) {
        return {
            error: "Invalid URL",
            message: error.message
        };
    }
}

// Browser interface
app.get("/", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>URL Analyzer</title>
            <style>
                body {
                    font-family: Arial;
                    background: #f4f4f4;
                    padding: 40px;
                }
                .container {
                    max-width: 900px;
                    margin: auto;
                    background: white;
                    padding: 25px;
                    border-radius: 10px;
                }
                textarea {
                    width: 100%;
                    height: 100px;
                    padding: 10px;
                    box-sizing: border-box;
                }
                button {
                    padding: 12px 25px;
                    background: #2563eb;
                    color: white;
                    border: none;
                    cursor: pointer;
                    margin-top: 10px;
                }
                pre {
                    background: #eee;
                    padding: 15px;
                    overflow-x: auto;
                    white-space: pre-wrap;
                    word-break: break-word;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>URL Analyzer</h1>
                <p>Enter any website URL:</p>

                <textarea id="url"
                    placeholder="https://example.com/page?id=123">
                </textarea>

                <br>
                <button onclick="analyze()">Analyze URL</button>

                <h2>URL Breakdown</h2>
                <pre id="result">Result will appear here...</pre>
            </div>

            <script>
                async function analyze() {
                    const url = document.getElementById("url").value.trim();

                    try {
                        const response = await fetch("/analyze", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ url })
                        });

                        const data = await response.json();

                        document.getElementById("result").textContent =
                            JSON.stringify(data, null, 4);

                    } catch (error) {
                        document.getElementById("result").textContent =
                            error.message;
                    }
                }
            </script>
        </body>
        </html>
    `);
});

// API endpoint
app.post("/analyze", (req, res) => {
    const inputURL = req.body.url;

    if (!inputURL) {
        return res.status(400).json({
            error: "URL is required"
        });
    }

    const result = analyzeURL(inputURL);

    if (result.error) {
        return res.status(400).json(result);
    }

    res.json(result);
});

// Start server
app.listen(PORT, () => {
    console.log(`URL Analyzer running at http://localhost:${PORT}`);
});
