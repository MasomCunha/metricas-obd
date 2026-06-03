import { CalculadoraView } from "@/components/calculadora/calculadora-view";

export const metadata = {
  title: "Calculadora de coeficientes",
};

export default function CalculadoraPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Calculadora de coeficientes</h1>
        <p className="text-sm text-muted-foreground">
          Simula a pontuação de qualquer classe de obediência. Independente das
          provas e binómios — nada é guardado na base de dados.
        </p>
      </header>

      <CalculadoraView />
    </main>
  );
}
