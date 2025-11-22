import React, { useState, useRef, useEffect } from "react";
import "./Mindm.css";

export default function Mindm() {
  const [nodes, setNodes] = useState(() => JSON.parse(localStorage.getItem("mindmapNodes") || "[]"));
  const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem("mindmapNotes") || "[]"));
  const [texts, setTexts] = useState(() => JSON.parse(localStorage.getItem("mindmapTexts") || "[]"));
  const [isDoodleMode, setIsDoodleMode] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [maps, setMaps] = useState(() => JSON.parse(localStorage.getItem("mindmapSaves") || "{}"));
  const [currentMap, setCurrentMap] = useState("Default");

  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  // 🎨 Canvas Setup
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#4b4b4b";
    ctxRef.current = ctx;

    const saved = localStorage.getItem("mindmapDoodle");
    if (saved) {
      const img = new Image();
      img.src = saved;
      img.onload = () => ctx.drawImage(img, 0, 0);
    }
  }, []);

  // ✏️ Drawing
  const startDraw = (e) => {
    if (!isDoodleMode) return;
    const { offsetX, offsetY } = e.nativeEvent;
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || !isDoodleMode) return;
    const { offsetX, offsetY } = e.nativeEvent;
    ctxRef.current.lineTo(offsetX, offsetY);
    ctxRef.current.stroke();
  };

  const endDraw = () => {
    if (isDrawing) {
      ctxRef.current.closePath();
      setIsDrawing(false);
      localStorage.setItem("mindmapDoodle", canvasRef.current.toDataURL());
    }
  };

  // 🧩 Node Management
  const addNode = (x, y) => {
    const newNode = { id: Date.now(), x, y, text: "New Idea 💡", color: randomColor() };
    const updated = [...nodes, newNode];
    setNodes(updated);
    localStorage.setItem("mindmapNodes", JSON.stringify(updated));
  };

  const updateNode = (id, text) => {
    const updated = nodes.map((n) => (n.id === id ? { ...n, text } : n));
    setNodes(updated);
    localStorage.setItem("mindmapNodes", JSON.stringify(updated));
  };

  const addNote = () => {
    const newNote = { id: Date.now(), text: "New Note 🗒️", x: 200, y: 200, color: randomNoteColor() };
    const updated = [...notes, newNote];
    setNotes(updated);
    localStorage.setItem("mindmapNotes", JSON.stringify(updated));
  };

  const addText = () => {
    const newText = { id: Date.now(), text: "New Text", x: 250, y: 250 };
    const updated = [...texts, newText];
    setTexts(updated);
    localStorage.setItem("mindmapTexts", JSON.stringify(updated));
  };

  const handleDrag = (id, e, type) => {
    const startX = e.clientX;
    const startY = e.clientY;

    const move = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (type === "node") {
        setNodes((prev) =>
          prev.map((n) => (n.id === id ? { ...n, x: n.x + dx, y: n.y + dy } : n))
        );
      } else if (type === "note") {
        setNotes((prev) =>
          prev.map((n) => (n.id === id ? { ...n, x: n.x + dx, y: n.y + dy } : n))
        );
      } else if (type === "text") {
        setTexts((prev) =>
          prev.map((t) => (t.id === id ? { ...t, x: t.x + dx, y: t.y + dy } : t))
        );
      }
    };

    const stop = () => {
      localStorage.setItem("mindmapNodes", JSON.stringify(nodes));
      localStorage.setItem("mindmapNotes", JSON.stringify(notes));
      localStorage.setItem("mindmapTexts", JSON.stringify(texts));
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
  };

  const randomColor = () => {
    const colors = ["#e7dff1", "#d9f0e1", "#f7b2bd", "#fff1c1", "#a1c4fd"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const randomNoteColor = () => {
    const colors = ["#fff2b2", "#c1f0d1", "#fcd0ba", "#d0e1ff"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // 💾 Save/Load Maps
  const saveMap = (name) => {
    if (!name) return;
    const mapData = { nodes, notes, texts, doodle: canvasRef.current.toDataURL() };
    const updated = { ...maps, [name]: mapData };
    setMaps(updated);
    localStorage.setItem("mindmapSaves", JSON.stringify(updated));
    setCurrentMap(name);
    alert(`✅ Map "${name}" saved!`);
  };

  const loadMap = (name) => {
    const map = maps[name];
    if (!map) return;
    setCurrentMap(name);
    setNodes(map.nodes || []);
    setNotes(map.notes || []);
    setTexts(map.texts || []);
    const ctx = canvasRef.current.getContext("2d");
    const img = new Image();
    img.src = map.doodle;
    img.onload = () => {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(img, 0, 0);
    };
  };

  return (
    <div className="mindmap-container" onDoubleClick={(e) => {
      if (!isDoodleMode) {
        const rect = e.currentTarget.getBoundingClientRect();
        addNode(e.clientX - rect.left, e.clientY - rect.top);
      }
    }}>
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        className={`doodle-canvas ${isDoodleMode ? "active" : ""}`}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
      />

      {/* Toolbar */}
      <div className="toolbar">
        <select value={currentMap} onChange={(e) => loadMap(e.target.value)}>
          {Object.keys(maps).map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
          <option value="Default">Default</option>
        </select>

        <button onClick={() => {
          const name = prompt("Save map as:");
          if (name) saveMap(name);
        }}>💾 Save</button>

        <button onClick={() => setIsDoodleMode(!isDoodleMode)}>
          {isDoodleMode ? "🖐️ Stop Doodling" : "✏️ Doodle Mode"}
        </button>
        <button onClick={addNote}>🗒️ Add Sticky</button>
        <button onClick={addText}>🔤 Add Text</button>

        <button onClick={() => {
          if (window.confirm("Clear everything?")) {
            localStorage.clear();
            setNodes([]); setNotes([]); setTexts([]);
            const ctx = canvasRef.current.getContext("2d");
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          }
        }}>🧹 Clear All</button>
      </div>

      {/* Nodes */}
      {nodes.map((node) => (
        <div
          key={node.id}
          className="mind-node"
          style={{ top: node.y, left: node.x, background: node.color }}
          onMouseDown={(e) => handleDrag(node.id, e, "node")}
        >
          <textarea value={node.text} onChange={(e) => updateNode(node.id, e.target.value)} />
        </div>
      ))}

      {/* Sticky Notes */}
      {notes.map((note) => (
        <div
          key={note.id}
          className="sticky-note"
          style={{ top: note.y, left: note.x, background: note.color }}
          onMouseDown={(e) => handleDrag(note.id, e, "note")}
        >
          <textarea
            value={note.text}
            onChange={(e) => {
              const updated = notes.map((n) =>
                n.id === note.id ? { ...n, text: e.target.value } : n
              );
              setNotes(updated);
              localStorage.setItem("mindmapNotes", JSON.stringify(updated));
            }}
          />
        </div>
      ))}

      {/* Text Blocks */}
      {texts.map((t) => (
        <div
          key={t.id}
          className="text-block"
          style={{ top: t.y, left: t.x }}
          onMouseDown={(e) => handleDrag(t.id, e, "text")}
        >
          <textarea
            value={t.text}
            onChange={(e) => {
              const el = e.target;
              el.style.height = "auto";
              el.style.height = el.scrollHeight + "px"; // dynamic resizing
              const updated = texts.map((x) =>
                x.id === t.id ? { ...x, text: e.target.value } : x
              );
              setTexts(updated);
              localStorage.setItem("mindmapTexts", JSON.stringify(updated));
            }}
            rows={1}
          />
        </div>
      ))}
    </div>
  );
}
