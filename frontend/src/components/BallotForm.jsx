import React, { useEffect, useState } from 'react';
import api from '../api';

export default function BallotForm({ electionId }) {
  const [positions, setPositions] = useState([]);
  const [selections, setSelections] = useState({});

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/elections/${electionId}/ballot`);
        setPositions(data.positions || []);
      } catch (err) {
        alert(err.response?.data?.error || 'Could not load ballot');
      }
    }
    load();
  }, [electionId]);

  function handleSelect(posId, candId) {
    setSelections(prev => ({ ...prev, [posId]: candId }));
  }

  async function submit() {
    const votes = Object.entries(selections).map(([position_id, candidate_id]) => ({ position_id, candidate_id }));
    try {
      await api.post(`/elections/${electionId}/vote`, { votes });
      alert('Vote submitted — thank you!');
    } catch (err) {
      alert(err.response?.data?.error || 'Vote failed');
    }
  }

  return (
    <div>
      <h3>Ballot</h3>
      {positions.map(pos => (
        <div key={pos.id} style={{ marginBottom: 12, padding: 8, border: '1px solid #ddd' }}>
          <h4>{pos.title}</h4>
          {pos.candidates.map(c => (
            <label key={c.id} style={{ display: 'block' }}>
              <input type="radio" name={pos.id} onChange={() => handleSelect(pos.id, c.id)} />
              {c.name} — <small>{c.manifesto}</small>
            </label>
          ))}
        </div>
      ))}
      <button onClick={submit}>Submit Vote</button>
    </div>
  );
}
