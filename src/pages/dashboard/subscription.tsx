import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function SubscriptionPage() {
  return <div className="p-6 flex items-center justify-center h-dvh">
    <FieldSet className="w-md">
      <FieldLegend>Mi suscripción</FieldLegend>
      <FieldDescription>Estas usando una versión de prueba, esta aplicación es totalmente gratuita, y puedes obtenerlo en <a href="https://apeinlab.com" target="_blank" rel="noopener noreferrer">https://apeinlab.com</a>. 
      Para brindar apoyo al desarrollador, puedes utilizar los siguientes medios de pago.</FieldDescription>
      <FieldGroup>
        <img src="/ape.png" alt="" className="size-44 mx-auto rounded-xl object-cover"/>
        <Field>
          <FieldLabel>Transferencia Interbank</FieldLabel>
          <Input type="text" value="8983497341932" readOnly />
        </Field>
        <Field>
          <FieldLabel>Transferencia Interbancaria</FieldLabel>
          <Input type="text" value="00389801349734193245" readOnly />
        </Field>
        <Field>
          <FieldDescription>
            Con Kapok Online, puedes maneja tus ventas desde cualquier parte del mundo, observa tus ventas en tiempo real, obten reportes automaticos y mucho más.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  </div>;
}
