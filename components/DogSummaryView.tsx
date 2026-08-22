import ReactMarkdown from "react-markdown";
import { Dog } from "@/entities/entitites"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export const DogSummaryView = ({ dog }: { dog: Dog }) => {
  return (
    <Card className="bg-yellow-50/70">
      <CardHeader>
        <CardTitle>Synthèse de {dog.name}</CardTitle>
      </CardHeader>
      <CardContent className="prose">
        <Button>Modifier</Button>
        <ReactMarkdown>{dog?.summary || "**Aucune** synthèse disponible."}</ReactMarkdown>
      </CardContent>
    </Card>
  )
}
