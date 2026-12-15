const apiUrl = process.env.API_URL
    ? process.env.API_URL.replace(/\/+$/, '')
    : 'http://192.168.1.209';
const mockDirectoryApi = process.env.MOCK_DIRECTORY_API === 'true';

module.exports = {

    database: {
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'powerterm_web_db',
        allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
    },

    api: {
        ip: apiUrl,
        mockDirectoryApi,
        directoryBase: mockDirectoryApi
            ? '/BS.Med.Web/api/services/MedApp/'
            : `${apiUrl}/BS.Med.Web/api/services/MedApp/`
    }

}