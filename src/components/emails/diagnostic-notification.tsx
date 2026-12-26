import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export type DiagnosticRow = { label: string; value: string };

export function DiagnosticNotificationEmail({
  name,
  rows,
}: {
  name: string;
  rows: DiagnosticRow[];
}) {
  return (
    <Html lang="pt">
      <Head />
      <Preview>Novo diagnóstico de {name}</Preview>
      <Body style={{ backgroundColor: "#0b1410", fontFamily: "sans-serif" }}>
        <Container style={{ maxWidth: "600px", padding: "32px 20px" }}>
          <Heading style={{ color: "#d9b26a", fontSize: "24px" }}>
            Novo diagnóstico: {name}
          </Heading>
          <Section>
            {rows.map((row) => (
              <div key={row.label}>
                <Text
                  style={{
                    color: "#94a396",
                    fontSize: "13px",
                    margin: "16px 0 2px",
                  }}
                >
                  {row.label}
                </Text>
                <Text
                  style={{
                    color: "#e8dcc4",
                    fontSize: "16px",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {row.value}
                </Text>
              </div>
            ))}
          </Section>
          <Text style={{ color: "#76857a", fontSize: "12px" }}>
            Enviado pelo chat de diagnóstico do site. Responder este e-mail
            responde direto para a pessoa.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
