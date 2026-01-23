import { HugeiconsIcon } from "@hugeicons/react";
import { CrownPlusIcon } from "@hugeicons/core-free-icons";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SubscriptionPage() {
  return <div className="p-6 flex items-center justify-center h-dvh">
    <FieldSet className="w-md">
      <FieldLegend>Mi suscripción</FieldLegend>
      <FieldDescription>Estas usando una versión de prueba, esta aplicación es totalmente gratuita, y puedes obtenerlo en <a href="https://apeinlab.com" target="_blank" rel="noopener noreferrer">https://apeinlab.com</a>. 
      Para brindar apoyo al desarrollador, puedes utilizar los siguientes medios de pago.</FieldDescription>
      <FieldGroup>
        <div className="size-44 bg-white rounded-lg p-2 flex items-center justify-center mx-auto border">
          <img src="/payment-qr.svg" alt="Subscription" className="grayscale opacity-85 w-[150px] h-[150px]" />
        </div>
        <Field>
          <FieldLabel>Transferencia Interbank</FieldLabel>
          <Input type="text" value="8983497341932" readOnly />
        </Field>
        <Field>
          <FieldLabel>Transferencia Interbancaria</FieldLabel>
          <Input type="text" value="00389801349734193245" readOnly />
        </Field>
        <Field>
          <a href="https://apeinlab.com" target="_blank" rel="noopener noreferrer">
            <Button variant="default" className="w-full">
              <HugeiconsIcon icon={CrownPlusIcon} strokeWidth={2} />
              Obtener Kapok Online
            </Button>
          </a>
          <FieldDescription>
            Con Kapok Online, puedes maneja tus ventas desde cualquier parte del mundo, observa tus ventas en tiempo real, obten reportes automaticos y mucho más.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  </div>;
}
