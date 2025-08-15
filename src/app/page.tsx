import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Pixel Pet</h1>
      <p className="text-lg text-center max-w-2xl">
        一個簡單的像素風格寵物養成遊戲，照顧你的虛擬寵物，看著它成長！
      </p>
    </main>
  );
}
