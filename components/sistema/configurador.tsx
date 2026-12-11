"use client";

/*
 * The one customizer. Every piece is configuration (lib/piezas.ts): an ordered list of questions,
 * each answer unlocking the next, the piece fixed beside them and the price always visible.
 * Adding a piece or a question means adding data here, never a new modal.
 */

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { PiezaViva, Variante } from "@/lib/catalogo";
import { subirFoto, type FotoSubida } from "@/lib/fotos";
import {
  imagenDe,
  LETRAS,
  METALES,
  type CampoGrabado,
  type Extra,
  type LetraId,
  type MetalId,
  type Paso,
} from "@/lib/piezas";
import { cn } from "@/lib/utils";
import { useBolsa } from "./bolsa";
import { Boton } from "./boton";
import { Precio, reduceMovimiento, TextoCambiante } from "./movimiento";

type Textos = Partial<Record<CampoGrabado["clave"], string>>;
type Elegido = { color?: MetalId; texto?: string };
type Slot = { estado: "vacio" } | { estado: "subiendo"; vista: string } | { estado: "lista"; vista: string; foto: FotoSubida };

export function Configurador({ pieza }: { pieza: PiezaViva }) {
  const { agregar } = useBolsa();
  const escenario = useRef<HTMLDivElement>(null);

  const metales = useMemo(() => [...new Set(pieza.variantes.map((v) => v.metal))], [pieza.variantes]);
  const [metal, setMetal] = useState<MetalId | null>(null);
  const [brillo, setBrillo] = useState(0);
  const [textos, setTextos] = useState<Textos>({});
  const [letra, setLetra] = useState<LetraId>("COOKIE");
  const pasoFotos = pieza.pasos.find((p) => p.tipo === "fotos");
  const [slots, setSlots] = useState<Slot[]>(() =>
    Array.from({ length: pasoFotos?.tipo === "fotos" ? pasoFotos.cantidad : 0 }, () => ({ estado: "vacio" })),
  );
  const [fotosPorWhatsApp, setFotosPorWhatsApp] = useState(false);
  const [elegidos, setElegidos] = useState<Record<string, Elegido>>({});
  const [fotoExtra, setFotoExtra] = useState<Slot>({ estado: "vacio" });
  const [diseno, setDiseno] = useState<string | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [confirmados, setConfirmados] = useState<Set<number>>(new Set());
  const [abierto, setAbierto] = useState<number | null>(null);
  const [cambiarLetra, setCambiarLetra] = useState(false);

  const pasoExtras = pieza.pasos.find((p) => p.tipo === "extras");
  const catalogoExtras: Extra[] = pasoExtras?.tipo === "extras" ? pasoExtras.extras.filter((e) => pieza.extras[e.clave]) : [];
  const extrasElegidos = catalogoExtras.filter((e) => elegidos[e.clave]);
  const sinGrabado = extrasElegidos.some((e) => e.reemplazaGrabado);

  const variante: Variante | undefined = pieza.variantes.find((v) => v.metal === metal);
  const valor =
    (variante?.precio ?? pieza.precio) + extrasElegidos.reduce((s, e) => s + pieza.extras[e.clave].precio, 0);

  const completo = (p: Paso): boolean => {
    if (p.tipo === "metal") return metal !== null;
    if (p.tipo === "grabado") return sinGrabado || p.campos.some((c) => (textos[c.clave] ?? "").trim().length > 0);
    if (p.tipo === "extras") return extrasElegidos.every((e) => !e.foto || fotoExtra.estado === "lista");
    if (p.tipo === "diseno") return true;
    return fotosPorWhatsApp || slots.every((s) => s.estado === "lista");
  };
  // A question is done once answered and confirmed; the first one not done is where the customer is.
  const hecho = (i: number) => completo(pieza.pasos[i]) && confirmados.has(i);
  const actual = pieza.pasos.findIndex((_, i) => !hecho(i));
  // Only one question is open at a time: the current one, or a done one reopened to change it.
  const abiertoAhora = abierto ?? (actual === -1 ? null : actual);
  // When a new question opens, bring it fully into view above the price bar.
  const primeraVez = useRef(true);
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    if (abiertoAhora === null) return;
    const t = setTimeout(
      () => document.getElementById(`paso-${abiertoAhora}`)?.scrollIntoView({ block: "nearest", behavior: reduceMovimiento() ? "auto" : "smooth" }),
      60,
    );
    return () => clearTimeout(t);
  }, [abiertoAhora]);
  const confirmar = (i: number) => {
    setConfirmados((c) => new Set(c).add(i));
    setAbierto(null);
  };
  const listo = actual === -1 && !slots.some((s) => s.estado === "subiendo") && fotoExtra.estado !== "subiendo";

  const alternarExtra = (e: Extra) =>
    setElegidos((x) => {
      const n = { ...x };
      if (n[e.clave]) delete n[e.clave];
      else n[e.clave] = { color: e.imagenes ? (metal && e.imagenes[metal] ? metal : (Object.keys(e.imagenes)[0] as MetalId)) : undefined };
      return n;
    });

  const elegirFotoExtra = async (file: File) => {
    const vista = URL.createObjectURL(file);
    setFotoExtra({ estado: "subiendo", vista });
    try {
      setFotoExtra({ estado: "lista", vista, foto: await subirFoto(file, slots.length + 1) });
    } catch (e) {
      URL.revokeObjectURL(vista);
      setFotoExtra({ estado: "vacio" });
      toast(e instanceof Error ? e.message : "No pudimos subir la foto.");
    }
  };

  const elegirMetal = (m: MetalId, i: number) => {
    if (m !== metal) {
      setMetal(m);
      setBrillo((n) => n + 1);
    }
    // Choosing is answering: the next question opens once the shine has started.
    setTimeout(() => confirmar(i), 420);
  };

  const elegirFoto = async (i: number, file: File) => {
    const vista = URL.createObjectURL(file);
    setSlots((s) => s.map((x, j) => (j === i ? { estado: "subiendo", vista } : x)));
    try {
      const foto = await subirFoto(file, i + 1);
      setSlots((s) => s.map((x, j) => (j === i ? { estado: "lista", vista, foto } : x)));
    } catch (e) {
      URL.revokeObjectURL(vista);
      setSlots((s) => s.map((x, j) => (j === i ? { estado: "vacio" } : x)));
      toast(e instanceof Error ? e.message : "No pudimos subir la foto.");
    }
  };

  const alAgregar = async () => {
    if (!listo || agregando) return;
    setAgregando(true);
    const metalNombre = metal ? METALES[metal].nombre : undefined;
    const fotos = [
      ...slots.flatMap((s) => (s.estado === "lista" ? [s.foto] : [])),
      ...(fotoExtra.estado === "lista" && elegidos.photo_engraving ? [fotoExtra.foto] : []),
    ];
    const frente = sinGrabado ? null : textos.front?.trim() || null;
    const disenoNombre = diseno ? pieza.disenos.find((d) => d.url === diseno)?.nombre : undefined;
    const detalles = [
      ...extrasElegidos.map((e) => {
        const el = elegidos[e.clave];
        return [e.nombre, el.color && METALES[el.color].nombre.toLowerCase(), el.texto && `“${el.texto}”`].filter(Boolean).join(" ");
      }),
      ...(disenoNombre ? ["con ilustración"] : []),
    ];
    await agregar(
      {
        productId: pieza.id,
        productVariantId: variante?.id ?? null,
        variantName: metalNombre,
        quantity: 1,
        title: pieza.nombre,
        unitPrice: valor,
        personalizationFront: frente,
        personalizationBack: pasoExtras
          ? JSON.stringify(cargaExtras({ metal, frente, catalogoExtras, elegidos, fotoExtra, disenos: pieza.disenos, diseno, pieza, valor }))
          : textos.back?.trim() || null,
        engravingFont: pieza.pasos.some((p) => p.tipo === "grabado") && !sinGrabado ? letra : null,
        selectedAddons: extrasElegidos.map((e) => pieza.extras[e.clave].id),
        detalles,
        photos: fotos,
        productImage: imagenDe(pieza, metal ?? undefined),
      },
      escenario.current,
    );
    setAgregando(false);
  };

  const grabado = pieza.pasos.find((p) => p.tipo === "grabado");
  const enGrabado = !!grabado && !sinGrabado && abiertoAhora === pieza.pasos.indexOf(grabado);
  const letraActual = LETRAS.find((l) => l.id === letra)!;

  /** One line that says what was answered, shown when the question is closed. */
  const resumenPaso = (paso: Paso): string => {
    if (paso.tipo === "metal") return metal ? METALES[metal].nombre : "";
    if (paso.tipo === "grabado")
      return sinGrabado ? "Fotograbado" : paso.campos.map((c) => textos[c.clave]?.trim()).filter(Boolean).join(" · ").replace(/\n/g, " ");
    if (paso.tipo === "extras") return extrasElegidos.map((e) => e.nombre).join(", ") || "Ninguno";
    if (paso.tipo === "diseno") return diseno ? "Con ilustración" : "Sin ilustración";
    return fotosPorWhatsApp ? "Por WhatsApp" : `${slots.length} fotos`;
  };

  const opcion = (activa: boolean) =>
    activa
      ? "bg-blanco shadow-[inset_0_0_0_1.5px_var(--tinta)]"
      : "bg-blanco shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:shadow-[inset_0_0_0_1px_var(--neutro-fuerte)]";

  const cuerpoPaso = (paso: Paso, i: number) => {
    if (paso.tipo === "metal")
      return (
        <div className="mt-5 flex flex-wrap gap-3">
          {metales.map((m) => (
            <button
              key={m}
              onClick={() => elegirMetal(m, i)}
              aria-pressed={metal === m}
              className={cn(
                "flex h-14 items-center gap-3 rounded-full pr-6 pl-2 text-body transition-[box-shadow,transform] duration-(--duracion-rapida) ease-(--ease-entrar) active:scale-[0.98]",
                opcion(metal === m),
              )}
            >
              <span className="size-10 rounded-full" style={{ background: METALES[m].muestra }} />
              {METALES[m].nombre}
            </button>
          ))}
        </div>
      );
    if (paso.tipo === "grabado") {
      if (sinGrabado) return <p className="mt-4 text-body text-tinta-2">Con fotograbado, la placa lleva tu foto en lugar del mensaje.</p>;
      return (
        <div className="mt-5 space-y-5">
          {paso.campos.map((c) => (
            <CampoTexto key={c.clave} campo={c} valor={textos[c.clave] ?? ""} onChange={(v) => setTextos((t) => ({ ...t, [c.clave]: v }))} />
          ))}
          {/* On mobile the piece is out of view while typing, so the engraving shows here too. */}
          <div className="md:hidden">
            <VistaGrabado campos={paso.campos} textos={textos} letra={letra} metal={metal} diseno={diseno} compacta />
          </div>
          <div className="text-caption text-tinta-2">
            Letra{" "}
            <span style={{ fontFamily: letraActual.css }} className="text-[18px] text-tinta">
              {letraActual.nombre}
            </span>
            {!cambiarLetra && (
              <button onClick={() => setCambiarLetra(true)} className="ml-3 text-granate hover:text-granate-hover">
                Cambiar letra
              </button>
            )}
            {cambiarLetra && (
              <div className="mt-3 flex animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] flex-wrap gap-2">
                {LETRAS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLetra(l.id);
                      setCambiarLetra(false);
                    }}
                    aria-pressed={letra === l.id}
                    className={cn("h-11 rounded-full px-5 text-[19px] text-tinta transition-shadow duration-(--duracion-rapida)", opcion(letra === l.id))}
                    style={{ fontFamily: l.css }}
                  >
                    {l.nombre}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }
    if (paso.tipo === "extras")
      return (
        <div className="mt-5 space-y-3">
          {catalogoExtras.map((e) => (
            <OpcionExtra
              key={e.clave}
              extra={e}
              precio={pieza.extras[e.clave].precio}
              elegido={elegidos[e.clave]}
              onAlternar={() => alternarExtra(e)}
              onCambiar={(c) => setElegidos((x) => ({ ...x, [e.clave]: { ...x[e.clave], ...c } }))}
              foto={e.foto ? fotoExtra : undefined}
              onFoto={elegirFotoExtra}
              onQuitarFoto={() => setFotoExtra({ estado: "vacio" })}
            />
          ))}
        </div>
      );
    if (paso.tipo === "diseno")
      return (
        <div className="mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          <button
            onClick={() => setDiseno(null)}
            aria-pressed={diseno === null}
            className={cn("grid aspect-square place-items-center rounded-md text-caption text-tinta-2 transition-shadow duration-(--duracion-rapida)", opcion(diseno === null))}
          >
            Ninguna
          </button>
          {pieza.disenos.map((d) => (
            <button
              key={d.url}
              onClick={() => setDiseno(d.url)}
              aria-pressed={diseno === d.url}
              aria-label={`Ilustración ${d.nombre.replace(/\D+/g, " ").trim()}`}
              className={cn("relative aspect-square overflow-hidden rounded-md transition-shadow duration-(--duracion-rapida)", opcion(diseno === d.url))}
            >
              <Image src={d.url} alt="" fill sizes="96px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      );
    return (
      <div className="mt-5">
        <div className={cn("grid grid-cols-2 gap-3 transition-opacity duration-(--duracion-base)", fotosPorWhatsApp && "opacity-35")}>
          {slots.map((sl, j) => (
            <RanuraFoto
              key={j}
              n={j + 1}
              slot={sl}
              desactivada={fotosPorWhatsApp}
              onElegir={(f) => elegirFoto(j, f)}
              onQuitar={() => setSlots((x) => x.map((y, k) => (k === j ? { estado: "vacio" } : y)))}
            />
          ))}
        </div>
        <label className="mt-4 flex cursor-pointer items-center gap-3 text-caption text-tinta-2">
          <input type="checkbox" checked={fotosPorWhatsApp} onChange={(e) => setFotosPorWhatsApp(e.target.checked)} className="size-4 accent-[var(--tinta)]" />
          Prefiero enviarlas por WhatsApp después de pagar.
        </label>
      </div>
    );
  };

  return (
    <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pt-20 pb-32 md:grid-cols-[1.15fr_1fr] md:gap-16 md:px-8 md:pt-28">
      {/* The piece: fixed while the questions scroll. */}
      <div className="md:sticky md:top-20 md:self-start">
        <div ref={escenario} className="relative aspect-square overflow-hidden rounded-xl bg-lino">
          <div className={cn("absolute inset-0 transition-opacity duration-(--duracion-lenta) ease-(--ease-mover)", enGrabado && "opacity-0")}>
            <Escenario pieza={pieza} metales={metales} metal={metal} />
          </div>
          {grabado?.tipo === "grabado" && (
            <div
              aria-hidden={!enGrabado}
              className={cn(
                "absolute inset-0 grid place-items-center p-[12%] transition-opacity duration-(--duracion-lenta) ease-(--ease-mover)",
                enGrabado ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <VistaGrabado campos={grabado.campos} textos={textos} letra={letra} metal={metal} diseno={diseno} />
            </div>
          )}
          {!enGrabado && extrasElegidos.some((e) => e.imagenes) && (
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
              {extrasElegidos.map((e) => {
                const c = elegidos[e.clave].color;
                const src = c && e.imagenes?.[c];
                if (!src) return null;
                return (
                  <span key={e.clave + c} className="relative size-16 animate-revelar overflow-hidden rounded-md bg-porcelana/80 backdrop-blur md:size-20">
                    <Image src={src} alt={e.nombre} fill sizes="80px" className="object-contain p-2 mix-blend-multiply" />
                  </span>
                );
              })}
            </div>
          )}
          {brillo > 0 && (
            <span
              key={brillo}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-brillar bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.55),transparent)] mix-blend-soft-light"
            />
          )}
        </div>
        <div className="mt-4 flex items-center justify-between text-caption text-tinta-3">
          <TextoCambiante texto={enGrabado ? "Así se lee tu grabado" : metal ? METALES[metal].nombre : pieza.categoria} />
          <span>Acero inoxidable</span>
        </div>
      </div>

      {/* The questions: one open at a time. */}
      <div>
        <h1 className="text-headline md:text-display">{pieza.nombre}.</h1>
        <p className="mt-2 text-body-lg text-tinta-2">{pieza.promesa}</p>

        <ol className="mt-8 border-b border-neutro-borde">
          {pieza.pasos.map((paso, i) => {
            const abiertoEste = abiertoAhora === i;
            const esteHecho = hecho(i) && !abiertoEste;
            const futuro = !abiertoEste && !esteHecho;
            const [tema] = paso.pregunta.split(". ");
            return (
              <li key={paso.tipo} id={`paso-${i}`} className="scroll-mt-20 scroll-mb-32 border-t border-neutro-borde">
                {!abiertoEste ? (
                  <button
                    onClick={() => esteHecho && setAbierto(i)}
                    disabled={futuro}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className={cn("shrink-0 text-title transition-colors duration-(--duracion-base)", futuro && "text-tinta-3/50")}>{tema}</span>
                    {esteHecho && (
                      <span className="flex min-w-0 items-center gap-4 text-body">
                        <span className="truncate text-tinta-2">{resumenPaso(paso)}</span>
                        <span className="shrink-0 text-caption text-granate">Cambiar</span>
                      </span>
                    )}
                  </button>
                ) : (
                  <div className="animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] pt-6 pb-8">
                    <Pregunta texto={paso.pregunta} />
                    {cuerpoPaso(paso, i)}
                    {paso.tipo !== "metal" && (
                      <Boton variante="secundario" className="mt-6" onClick={() => confirmar(i)} disabled={!completo(paso)}>
                        Continuar
                      </Boton>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* Summary and the single primary action of the page. */}
        <div className="sticky bottom-0 -mx-5 border-t border-neutro-borde bg-porcelana px-5 py-4 md:mx-0 md:border-t-0 md:px-0 md:py-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-body-lg">
                <Precio valor={valor} />
              </p>
              <p className="truncate text-caption text-tinta-3">
                {listo
                  ? "Lista para tu bolsa."
                  : pieza.pasos[actual] && completo(pieza.pasos[actual])
                    ? "Toca Continuar para seguir."
                    : `Falta: ${pieza.pasos[actual]?.pregunta.split(".")[0].toLowerCase() ?? "un momento"}`}
              </p>
            </div>
            <Boton onClick={alAgregar} disabled={!listo || agregando} className="shrink-0">
              Agregar a la bolsa
            </Boton>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pregunta({ texto }: { texto: string }) {
  const [tema, ...resto] = texto.split(". ");
  return (
    <h2 className="text-title">
      {tema}. <span className="text-tinta-3">{resto.join(". ")}</span>
    </h2>
  );
}

/** Transformar: one photo per metal stacked; the chosen one fades in over 700ms. */
function Escenario({ pieza, metales, metal }: { pieza: PiezaViva; metales: MetalId[]; metal: MetalId | null }) {
  const capas = metales.length ? metales : (["base"] as const);
  const visible = metal ?? capas[0];
  return (
    <>
      {capas.map((m) => {
        const src = m === "base" ? imagenDe(pieza) : imagenDe(pieza, m);
        if (!src) return null;
        return (
          <Image
            key={m}
            src={src}
            alt={m === visible ? pieza.nombre : ""}
            fill
            priority
            sizes="(min-width: 768px) 600px, 100vw"
            className={cn(
              "object-contain p-[10%] mix-blend-multiply transition-opacity duration-(--duracion-lenta) ease-(--ease-mover)",
              m === visible ? "opacity-100" : "opacity-0",
            )}
          />
        );
      })}
    </>
  );
}

/** The engraving as it will read on the metal; the laser passes once when typing stops. */
function VistaGrabado({
  campos,
  textos,
  letra,
  metal,
  diseno,
  compacta,
}: {
  campos: CampoGrabado[];
  textos: Textos;
  letra: LetraId;
  metal: MetalId | null;
  diseno?: string | null;
  compacta?: boolean;
}) {
  const [pasada, setPasada] = useState(0);
  const escrito = campos.map((c) => textos[c.clave] ?? "").join("\n");
  useEffect(() => {
    if (!escrito.trim()) return;
    const t = setTimeout(() => setPasada((n) => n + 1), 600);
    return () => clearTimeout(t);
  }, [escrito, letra]);

  const fuente = LETRAS.find((l) => l.id === letra)!.css;
  const oscuro = metal === "negro";

  return (
    <div className="w-full">
      <div className={cn("grid gap-4", campos.length > 1 && "grid-cols-2")}>
        {campos.map((c) => (
          <div
            key={c.clave}
            className={cn(
              "@container relative grid place-items-center overflow-hidden px-5 py-6 text-center",
              compacta ? "min-h-28 rounded-lg" : "aspect-[4/5] rounded-xl shadow-[0_18px_40px_rgb(27_22_18/0.18)]",
            )}
            style={{ background: metal ? METALES[metal].muestra : "var(--metal-plata)" }}
          >
            <span
              key={pasada}
              className={cn(
                "leading-tight break-words whitespace-pre-line",
                (textos[c.clave] ?? c.ejemplo).length > 60 ? "text-[15px]" : "text-[22px]",
                oscuro
                  ? "text-[rgb(255_255_255/0.85)] [text-shadow:0_-1px_0_rgb(0_0_0/0.5)]"
                  : "text-[rgb(40_30_20/0.78)] [text-shadow:0_1px_0_rgb(255_255_255/0.35)]",
                pasada > 0 && "grabar",
              )}
              style={{ fontFamily: fuente }}
            >
              {diseno && (
                // eslint-disable-next-line @next/next/no-img-element -- small illustration preview
                <img src={diseno} alt="" className={cn("mx-auto mb-2 h-12 w-auto object-contain", oscuro ? "invert" : "opacity-70 mix-blend-multiply")} />
              )}
              {textos[c.clave]?.trim() || <span className="opacity-45">{c.ejemplo}</span>}
            </span>
            {pasada > 0 && textos[c.clave]?.trim() && <span key={`l${pasada}`} aria-hidden className="laser" />}
            <span className={cn("absolute bottom-1.5 left-2.5 text-[10px]", oscuro ? "text-white/50" : "text-[rgb(40_30_20/0.5)]")}>{c.etiqueta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CampoTexto({ campo, valor, onChange }: { campo: CampoGrabado; valor: string; onChange: (v: string) => void }) {
  const lineas = campo.lineas ?? 1;
  const porLinea = campo.maxPorLinea;
  const limpiar = (v: string) =>
    v
      .split("\n")
      .slice(0, lineas)
      .map((l) => (porLinea ? l.slice(0, porLinea) : l))
      .join("\n")
      .slice(0, campo.max);
  const tope = porLinea ?? campo.max;
  const usados = porLinea ? Math.max(...valor.split("\n").map((l) => l.length)) : valor.length;
  const id = `campo-${campo.clave}`;
  const clase =
    "w-full rounded-md bg-blanco px-4 py-3.5 text-body-lg shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] outline-none transition-shadow duration-(--duracion-rapida) placeholder:text-tinta-3/60 focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]";
  return (
    <div>
      <div className="mb-2 flex justify-between text-label">
        <label htmlFor={id} className="text-tinta-2">
          {campo.etiqueta}
        </label>
        <span className={cn("tabular-nums", usados >= tope ? "text-granate" : "text-tinta-3")}>
          {usados}/{tope}
          {porLinea && " por línea"}
        </span>
      </div>
      {lineas > 1 ? (
        <textarea
          id={id}
          rows={Math.min(lineas, 5)}
          value={valor}
          placeholder={campo.ejemplo}
          onChange={(e) => onChange(limpiar(e.target.value))}
          className={cn(clase, "resize-none")}
        />
      ) : (
        <input
          id={id}
          value={valor}
          maxLength={campo.max}
          placeholder={campo.ejemplo}
          onChange={(e) => onChange(e.target.value)}
          className={clase}
        />
      )}
    </div>
  );
}

function RanuraFoto({
  n,
  slot,
  desactivada,
  onElegir,
  onQuitar,
}: {
  n: number;
  slot: Slot;
  desactivada: boolean;
  onElegir: (f: File) => void;
  onQuitar: () => void;
}) {
  if (slot.estado === "vacio") {
    return (
      <label
        className={cn(
          "grid aspect-square cursor-pointer place-items-center rounded-lg bg-blanco text-center shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] transition-colors duration-(--duracion-rapida) hover:bg-neutro-hover",
          desactivada && "pointer-events-none",
        )}
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={desactivada}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onElegir(f);
            e.target.value = "";
          }}
        />
        <span>
          <span className="block text-[28px] leading-none font-light text-tinta-3">+</span>
          <span className="mt-2 block text-caption text-tinta-2">Foto {n}</span>
        </span>
      </label>
    );
  }
  return (
    <div className="relative aspect-square animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] overflow-hidden rounded-lg bg-lino">
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
      <img src={slot.vista} alt={`Foto ${n}`} className="size-full object-cover" />
      {slot.estado === "subiendo" ? (
        <span className="absolute inset-0 grid place-items-center bg-tinta/35 text-caption text-blanco">Subiendo…</span>
      ) : (
        <button
          onClick={onQuitar}
          className="absolute top-2 right-2 rounded-full bg-tinta/70 px-3 py-1 text-caption text-blanco backdrop-blur transition-colors duration-(--duracion-rapida) hover:bg-tinta"
        >
          Cambiar
        </button>
      )}
    </div>
  );
}

/** An add-on: a row that expands when chosen to ask its metal, text or photo. */
function OpcionExtra({
  extra,
  precio,
  elegido,
  onAlternar,
  onCambiar,
  foto,
  onFoto,
  onQuitarFoto,
}: {
  extra: Extra;
  precio: number;
  elegido?: Elegido;
  onAlternar: () => void;
  onCambiar: (c: Elegido) => void;
  foto?: Slot;
  onFoto: (f: File) => void;
  onQuitarFoto: () => void;
}) {
  const activo = !!elegido;
  const colores = extra.imagenes ? (Object.keys(extra.imagenes) as MetalId[]) : [];
  return (
    <div
      className={cn(
        "rounded-lg bg-blanco transition-shadow duration-(--duracion-rapida)",
        activo ? "shadow-[inset_0_0_0_1.5px_var(--tinta)]" : "shadow-[inset_0_0_0_1px_var(--neutro-borde)] hover:shadow-[inset_0_0_0_1px_var(--neutro-fuerte)]",
      )}
    >
      <button onClick={onAlternar} aria-pressed={activo} className="flex w-full items-center gap-4 p-4 text-left">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-lino">
          {extra.imagenes && (
            <Image src={extra.imagenes[elegido?.color ?? colores[0]]!} alt="" fill sizes="48px" className="object-contain p-1.5 mix-blend-multiply" />
          )}
          {extra.foto && <span className="grid size-full place-items-center text-[20px] text-tinta-3">◐</span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body font-medium">{extra.nombre}</span>
          <span className="block text-caption text-tinta-3">{extra.detalle}</span>
        </span>
        <span className="shrink-0 text-caption text-tinta-2 tabular-nums">+ $ {new Intl.NumberFormat("es-CO").format(precio)}</span>
        <span
          aria-hidden
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-full text-[14px] leading-none transition-[background-color,color,transform] duration-(--duracion-base) ease-(--ease-entrar)",
            activo ? "rotate-45 bg-tinta text-blanco" : "bg-neutro-hover text-tinta-2",
          )}
        >
          +
        </span>
      </button>

      {activo && (colores.length > 0 || extra.texto || extra.foto) && (
        <div className="animate-[revelar_var(--duracion-base)_var(--ease-entrar)_both] space-y-4 border-t border-neutro-borde p-4">
          {colores.length > 0 && (
            <div className="flex gap-2">
              {colores.map((c) => (
                <button
                  key={c}
                  onClick={() => onCambiar({ color: c })}
                  aria-pressed={elegido?.color === c}
                  className={cn(
                    "flex h-10 items-center gap-2 rounded-full pr-4 pl-1.5 text-caption transition-shadow duration-(--duracion-rapida)",
                    elegido?.color === c ? "shadow-[inset_0_0_0_1.5px_var(--tinta)]" : "shadow-[inset_0_0_0_1px_var(--neutro-borde)]",
                  )}
                >
                  <span className="size-7 rounded-full" style={{ background: METALES[c].muestra }} />
                  {METALES[c].nombre}
                </button>
              ))}
            </div>
          )}
          {extra.texto && (
            <div>
              <div className="mb-2 flex justify-between text-label">
                <label htmlFor={`extra-${extra.clave}`} className="text-tinta-2">
                  {extra.texto.etiqueta}
                </label>
                <span className="text-tinta-3 tabular-nums">
                  {(elegido?.texto ?? "").length}/{extra.texto.max}
                </span>
              </div>
              <input
                id={`extra-${extra.clave}`}
                value={elegido?.texto ?? ""}
                maxLength={extra.texto.max}
                placeholder={extra.texto.ejemplo}
                onChange={(e) => onCambiar({ texto: e.target.value })}
                className="w-full rounded-md bg-blanco px-4 py-3 text-body shadow-[inset_0_0_0_1px_var(--neutro-fuerte)] outline-none transition-shadow duration-(--duracion-rapida) placeholder:text-tinta-3/60 focus:shadow-[inset_0_0_0_1.5px_var(--tinta)]"
              />
            </div>
          )}
          {foto && (
            <div className="w-36">
              <RanuraFoto n={1} slot={foto} desactivada={false} onElegir={onFoto} onQuitar={onQuitarFoto} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/*
 * The keychain's order detail, in the exact shape the old customizer stored in
 * personalization_back, so the admin and anything reading past orders keep working.
 */
function cargaExtras({
  metal,
  frente,
  catalogoExtras,
  elegidos,
  fotoExtra,
  disenos,
  diseno,
  pieza,
  valor,
}: {
  metal: MetalId | null;
  frente: string | null;
  catalogoExtras: Extra[];
  elegidos: Record<string, Elegido>;
  fotoExtra: Slot;
  disenos: PiezaViva["disenos"];
  diseno: string | null;
  pieza: PiezaViva;
  valor: number;
}) {
  const color = (m?: MetalId | null) => (m === "negro" ? "black" : "silver");
  const parte = (clave: string) => {
    const e = elegidos[clave];
    if (!e || !catalogoExtras.some((x) => x.clave === clave)) return null;
    return { color: color(e.color), text: e.texto ?? "" };
  };
  const d = disenos.find((x) => x.url === diseno);
  return {
    base: { color: color(metal), text: frente ?? "" },
    helmet: parte("helmet"),
    small: parte("small"),
    moto: elegidos.moto ? { color: color(elegidos.moto.color) } : null,
    photoEngraving: elegidos.photo_engraving ? { hasPhoto: fotoExtra.estado === "lista" } : null,
    vectorDesign: d ? { name: d.nombre, path: d.nombre, publicUrl: d.url } : null,
    selectedAddonIds: catalogoExtras.filter((e) => elegidos[e.clave]).map((e) => pieza.extras[e.clave].id),
    total: valor,
  };
}
