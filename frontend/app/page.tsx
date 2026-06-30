import Link from "next/link";

export default function Home() {
  const cards = [
    {
      title: "Upload JSON",
      href: "/diax-upload-json",
      emoji: "📥",
      description: "Upload wiadomości z Diax, format JSON",
    },
    {
      title: "Messages",
      href: "/diax-messages",
      emoji: "💬",
      description: "Przegląd wiadomości",
    },
    {
      title: "Ranking",
      href: "/diax-export-ranking",
      emoji: "🏆",
      description: "Generuj ranking gildii",
    },
    {
      title: "Members",
      href: "/members/list",
      emoji: "👥",
      description: "Lista członków",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">

      <div className="bg-white rounded-xl shadow p-8 mb-8">

        <h1 className="text-4xl font-bold">
          🏰 Generator rankingu diaxowania
        </h1>

        <p className="text-lg mt-2 text-gray-600">
          Guild:{" "}
          <a
            href="https://foe.scoredb.io/PL8/Player/1221643"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:underline"
          >
            ⭐ Valar Morghulis ⭐
          </a>
        </p>

        <p className="text-gray-500">
          Forge of Empires • World Houndsmoor
        </p>

      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

        {cards.map(card => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-white rounded-xl shadow hover:shadow-lg transition p-6"
          >
            <div className="text-4xl mb-3">
              {card.emoji}
            </div>

            <h2 className="font-semibold text-xl">
              {card.title}
            </h2>

            <p className="text-gray-500 mt-2">
              {card.description}
            </p>

          </Link>
        ))}

      </div>

      <div className="bg-white rounded-xl shadow p-8 mt-8">

        <h2 className="text-2xl font-semibold mb-4">
          🚀 Workflow
        </h2>

        <ol className="list-decimal ml-6 space-y-2">
          <li>Clear message.</li>
          <li>Upload JSON.</li>
          <li>Zweryfikuj poprawność importu.</li>
          <li>Wygeneruj ranking.</li>
          <li>Wyeksportuj JSON.</li>
        </ol>

      </div>

    </div>
  );
}