function sanitizeNASAResponse(data) {

    if (Array.isArray(data)) {
        return data.map(sanitizeNASAResponse);
    }

    if (data && typeof data === "object") {

        const sanitized = {};

        for (const key in data) {
            sanitized[key] = sanitizeNASAResponse(data[key]);
        }

        return sanitized;
    }

    if (typeof data === "string") {

        try {
            const url = new URL(data);

            if (url.searchParams.has("api_key")) {
                url.searchParams.delete("api_key");
                return url.toString();
            }

        } catch (error) {
            return data;
        }
    }

    return data;
}

module.exports = sanitizeNASAResponse;