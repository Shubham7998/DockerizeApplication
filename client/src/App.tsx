import React, { useEffect, useState } from 'react';
import logo from './logo.svg';
import './App.css';
import axios from 'axios';

function App() {
  const [data, setData] = useState<any[]>([]);

  const getData = async () => {
    try {
      const response = await axios.get("http://localhost:8080/WeatherForecast");
      console.log(response.data);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <p>
          Weather Forecast Data from Backend:
        </p>

        {/* Weather UI Section */}
        <div style={{ width: "80%", marginTop: 20 }}>
          {data.length > 0 ? (
            data.map((item, index) => (
              <div 
                key={index}
                style={{
                  background: "#ffffff22",
                  padding: "16px",
                  marginBottom: "12px",
                  borderRadius: "10px",
                  textAlign: "left"
                }}
              >
                <p><strong>Date:</strong> {item.date}</p>
                <p><strong>Temperature (C):</strong> {item.temperatureC}</p>
                <p><strong>Temperature (F):</strong> {item.temperatureF}</p>
                <p><strong>Summary:</strong> {item.summary}</p>
              </div>
            ))
          ) : (
            <p>Loading weather data...</p>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
