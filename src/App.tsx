import {useEffect, useState} from 'react'
import axios from 'axios';
import './App.css'

function App() {
    const [message, setMessage] = useState('Loading...');
    const [dataMap, setDataMap] = useState<Map<string, string> | undefined>(undefined);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    // Helper to get CSRF token from cookies

    useEffect(() => {
        // Axios will automatically include the session cookie sent by the backend
        axios.get('/api/user-info')
            .then(response => {
                console.log(response.data);
                setMessage(response.data);
                setIsAuthenticated(true);
                console.log(typeof response.data);
                setDataMap(new Map(Object.entries(response.data)))
            })
            .catch(error => {
                if (error.response && error.response.status === 401) {
                    // If not authenticated, the backend will initiate the redirect on full page load/navigation
                    // For SPA, inform the user or redirect them to the login endpoint
                    setMessage('Not authenticated. Please log in.');
                    setIsAuthenticated(false);
                    // Redirect the user to the Spring Security login endpoint
                    // window.location.href = 'http://localhost:9090/oauth2/authorization/azure';
                    window.location.href = '/oauth2/authorization/azure';
                } else {
                    setMessage('Error fetching data: ' + error.message);
                }
            });
    }, []);

    const handleLogin = () => {
        // Manually trigger the login redirect if necessary (e.g., from a login button)
        //window.location.href = 'http://localhost:9090/oauth2/authorization/azure';
        window.location.href = '/oauth2/authorization/azure';
    };

    const handleLogout = () => {
        // Trigger the Spring Security logout endpoint
        //window.location.href = 'http://localhost:9090/logout';
        window.location.href = '/logout';
    };
    if (!dataMap) {
        return <div>Loading or data unavailable...</div>;
    }

    return (
        <div className="App">
            <h1>Azure AD BFF Integration</h1>
            {isAuthenticated ? (
                <div>
                    {Array.from(dataMap.entries()).map(([key, val]) => (
                        <p key={key}>{key}: {val}</p>
                    ))}
                    <button onClick={handleLogout}>Logout</button>
                </div>
            ) : (
                <div>
                    <p>{message}</p>
                    <button onClick={handleLogin}>Login with Azure AD</button>
                </div>
            )}
        </div>
    );
}

export default App
