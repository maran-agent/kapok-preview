"use client";

import { useProductsQuery } from "@/hooks/use-products-query";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "../ui/input-group";
import { useBranch } from "../providers/branch-provider";
import { HugeiconsIcon } from "@hugeicons/react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Separator } from "../ui/separator";
import { FilterIcon, TagIcon, Mic02Icon, AiMicIcon } from "@hugeicons/core-free-icons";
import React from "react";
import { cn } from "@/lib/utils";

export function SearchProduct({
  search, 
  setSearch,
  selectedBrand,
  setSelectedBrand
}: {
  search: string;
  setSearch: (search: string) => void;
  selectedBrand: string | null;
  setSelectedBrand: (brand: string | null) => void;
}) {
    const { branch } = useBranch();
    const { data: products = [] } = useProductsQuery(branch?.id);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [isListening, setIsListening] = React.useState(false);
    const recognitionRef = React.useRef<any>(null);

    // Extract unique brands from products
    const availableBrands = React.useMemo(() => {
      const brands = products
        .map(product => product.brand)
        .filter((brand): brand is string => Boolean(brand && brand.trim()))
        .filter((brand, index, self) => self.indexOf(brand) === index) // Get unique values
        .sort(); // Sort alphabetically
      return brands;
    }, [products]);

    const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
    }, [setSearch]);

    // Initialize Speech Recognition
    // NOTA: Usa la Web Speech API del navegador, funciona principalmente offline
    // (algunos navegadores pueden requerir conexión para el procesamiento)
    React.useEffect(() => {
      if (typeof window === 'undefined') return;

      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        console.warn('Speech Recognition API no está disponible en este navegador');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'es-ES'; // Español

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setSearch(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Error en reconocimiento de voz:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;

      return () => {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      };
    }, [setSearch]);

    const toggleListening = React.useCallback(() => {
      if (!recognitionRef.current) return;

      if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
      } else {
        try {
          recognitionRef.current.start();
        } catch (error) {
          console.error('Error al iniciar reconocimiento de voz:', error);
          setIsListening(false);
        }
      }
    }, [isListening]);

    // Focus input when space key is pressed (unless already typing in another input)
    React.useEffect(() => {
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
        // Only focus if space is pressed and user is not typing in an input, textarea, etc.
        if (e.key === ' ' && 
            e.target instanceof HTMLElement && 
            e.target.tagName !== 'INPUT' && 
            e.target.tagName !== 'TEXTAREA' &&
            !e.target.isContentEditable) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      };

      window.addEventListener('keydown', handleGlobalKeyDown);
      return () => {
        window.removeEventListener('keydown', handleGlobalKeyDown);
      };
    }, []);
    
  return (
    <div className="sticky bottom-0 left-0 right-0 p-4">
      <InputGroup className="w-2xl mx-auto bg-card dark:bg-card! z-10">
        <InputGroupInput 
          ref={inputRef}
          placeholder="Busqueda de productos, por nombre o descripción..."
          value={search}
          onChange={handleSearchChange}
          className="mb-4"
        />
        <InputGroupAddon align="block-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton variant="outline"> <HugeiconsIcon icon={TagIcon} strokeWidth={2} />Categoria</InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="start"
            >
              <DropdownMenuItem>General</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton variant="outline">
                <HugeiconsIcon icon={FilterIcon} strokeWidth={2} />
                {selectedBrand ? selectedBrand : "Marca"}
              </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="center"
              className="w-44"
            >
              {selectedBrand && (
                <>
                  <DropdownMenuItem onClick={() => setSelectedBrand(null)}>
                    Todas las marcas
                  </DropdownMenuItem>
                  <Separator className="my-1" />
                </>
              )}
              {availableBrands.length > 0 ? (
                availableBrands.map((brand) => (
                  <DropdownMenuItem 
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                  >
                    {brand}
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem disabled>No hay marcas disponibles</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <InputGroupText className="ml-auto">{products.length} productos</InputGroupText>
          <Separator orientation="vertical" className="!my-2" />
          <InputGroupButton
            variant="default"
            className={cn(
              "rounded-full transition-all duration-200 relative",
              isListening && "animate-pulse bg-destructive hover:bg-destructive/90"
            )}
            size="icon-sm"
            onClick={toggleListening}
            type="button"
            title={isListening ? "Detener grabación" : "Iniciar grabación de voz"}
          >
            {isListening && (
              <span className="absolute inset-0 rounded-full bg-destructive/20 animate-ping" />
            )}
            <HugeiconsIcon 
              icon={isListening ? AiMicIcon : Mic02Icon} 
              strokeWidth={2}
              className={cn(
                "transition-all duration-200 relative z-10",
                isListening && "scale-110 animate-pulse"
              )}
            />
            <span className="sr-only">{isListening ? "Detener grabación" : "Enviar búsqueda"}</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
)
}