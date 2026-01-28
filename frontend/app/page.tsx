import Image from "next/image";

export default function Home() {
  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow">
      <Image
        className="mb-6"
        src="/next.svg"
        alt="Next.js logo"
        width={100}
        height={20}
        priority
      />

      <h1 className="text-3xl font-semibold mb-4">
        To get started, edit the page.tsx file.
      </h1>

      <p className="text-zinc-600 mb-6">
        Looking for a starting point or more instructions? Head over to Templates
        or the Learning center.
      </p>
    </div>
  );
}
