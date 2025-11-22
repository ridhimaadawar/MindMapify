export default function Journal() {
  return (
    <div className="page">
      <h2>Journal</h2>
      <div className="card">✍️ Journal history & entries will go here.</div>
    </div>
  );
}

const prompts = [
  "What's one small win today?",
  "What are you grateful for?",
  "What challenge did you face?",
  "What’s one thing you’ll do tomorrow?",
  "What made you smile today?",
  "What would make tomorrow easier?",
];

const todayIndex = new Date().getDate() % prompts.length;
const todayPrompt = prompts[todayIndex];
