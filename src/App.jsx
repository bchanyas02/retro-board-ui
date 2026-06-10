
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import { useEffect, useState } from 'react';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs'; 

const CATEGORIES = ['went-well', 'to-improve', 'action-items'];

function App() {
  const [cards, setCards] = useState([]);
  const [stompClient, setStompClient] = useState(null);
  const [newCard, setNewCard] = useState({ content: '', category: 'went-well', author: '' });

  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws');
    const client = Stomp.over(socket);
    
    client.connect({}, () => {
      client.subscribe('/topic/cards', (message) => {
        const card = JSON.parse(message.body);
        setCards((prev) => [...prev, card]);
      });
      client.subscribe('/topic/cards/delete', (message) => {
        setCards((prev) => prev.filter((c) => c.id !== message.body));
      });
    });
    
    setStompClient(client);
    fetch('http://localhost:8080/api/cards')
      .then(res => res.json())
      .then(setCards);
      
    return () => client.disconnect();
  }, []);

  const addCard = () => {
    if (stompClient && newCard.content) {
      stompClient.send('/app/card/add', {}, JSON.stringify(newCard));
      setNewCard({ ...newCard, content: '' });
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Retro Board</h1>
      <input placeholder="Author" value={newCard.author} onChange={(e) => setNewCard({...newCard, author: e.target.value})} />
      <input placeholder="Comment" value={newCard.content} onChange={(e) => setNewCard({...newCard, content: e.target.value})} />
      <select value={newCard.category} onChange={(e) => setNewCard({...newCard, category: e.target.value})}>
        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <button onClick={addCard}>Add</button>
      
      <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
        {CATEGORIES.map(cat => (
          <div key={cat} style={{ flex: 1, background: '#f0f0f0', padding: 10 }}>
            <h3>{cat}</h3>
            {cards.filter(c => c.category === cat).map(card => (
              <div key={card.id} style={{ background: '#fff', padding: 10, margin: 5 }}>
                <p>{card.content}</p>
                <small>- {card.author}</small>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App
