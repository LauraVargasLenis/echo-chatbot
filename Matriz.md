# Matriz de decisión ponderada: selección de modelos de IA

> **Nota:** los puntajes (escala de 1 a 10, donde 10 es lo mejor) son estimaciones ilustrativas con fines académicos, basadas en las características generales de cada modelo. No provienen de mediciones reales.

## 1. Criterios y ponderación

| Criterio | Peso | Justificación |
|---|---|---|
| **Calidad** | 40 % | Es el criterio de mayor peso porque el sistema necesita respuestas concretas y precisas. Una respuesta vaga o incorrecta afecta directamente el resultado final. |
| **Costo** | 30 % | Se busca una solución gratuita o de muy bajo costo. Sigue siendo importante, pero ya no es el factor decisivo: se acepta sacrificar algo de ahorro si a cambio se gana calidad. |
| **Privacidad** | 20 % | Se necesita controlar ciertos parámetros del manejo de datos. Ese control se implementa desde el código (filtrado, anonimización, qué información se envía al modelo), por lo que la privacidad del proveedor pesa, pero no es absoluta. |
| **Latencia** | 10 % | Es el criterio con menor peso: la aplicación no requiere respuestas inmediatas, así que un tiempo de respuesta mayor es aceptable. |

## 2. Modelos evaluados

| Modelo | Tipo |
|---|---|
| NVIDIA Nemotron 3 Ultra | Abierto vía intermediario (**en uso, principal**) |
| ScaleDown Toolcall Fast | Abierto vía intermediario (**en uso**) |
| Meta Muse Ember 1.1 | Abierto vía intermediario (**en uso**) |
| Gemini 2.5 Flash | Comercial por API |
| Claude Sonnet | Comercial por API |
| GPT-4o | Comercial por API |
| Qwen3 32B | Abierto en servidor propio |
| Llama 3.3 70B | Abierto en servidor propio |

## 3. Matriz de puntajes y resultado

| Posición | Modelo | Calidad (40 %) | Costo (30 %) | Privacidad (20 %) | Latencia (10 %) | **Total** |
|:---:|---|:---:|:---:|:---:|:---:|:---:|
| 1 | **NVIDIA Nemotron 3 Ultra** | 9 | 10 | 5 | 7 | **8,3** |
| 2 | **Meta Muse Ember 1.1** | 8 | 10 | 5 | 8 | **8,0** |
| 3 | **ScaleDown Toolcall Fast** | 7 | 10 | 5 | 9 | **7,7** |
| 4 | Gemini 2.5 Flash | 8 | 7 | 6 | 9 | 7,4 |
| 5 | Claude Sonnet | 10 | 4 | 7 | 7 | 7,3 |
| 5 | Qwen3 32B | 8 | 5 | 10 | 6 | 7,3 |
| 7 | GPT-4o | 9 | 4 | 6 | 8 | 6,8 |
| 8 | Llama 3.3 70B | 8 | 3 | 10 | 5 | 6,6 |

## 4. Justificación de los puntajes por criterio

- **Calidad:** Claude Sonnet y GPT-4o lideran en razonamiento general. Nemotron 3 Ultra, por su gran tamaño (550B de parámetros), se acerca bastante a ellos. Muse Ember y Qwen3 ofrecen un nivel sólido. ScaleDown Toolcall Fast está optimizado para llamadas a herramientas, no para razonamiento general, por eso su puntaje es menor.
- **Costo:** los tres modelos en uso tienen nivel gratuito (`:free`), por lo que obtienen 10. Los modelos comerciales cobran por token y los autoalojados requieren GPU, energía y mantenimiento.
- **Privacidad:** los modelos autoalojados obtienen 10 porque los datos no salen de la infraestructura propia. Los modelos vía intermediario obtienen 5 porque los datos pasan por un tercero. Esa debilidad se mitiga desde el código controlando qué información se envía.
- **Latencia:** ScaleDown y Gemini Flash son rápidos por diseño. Los modelos grandes dependen del hardware o de la carga del servicio. Al pesar solo 10 %, esta diferencia casi no afecta el resultado.

## 5. Conclusión

Con la nueva ponderación (calidad 40 %, costo 30 %, privacidad 20 %, latencia 10 %), los tres modelos en uso siguen ocupando los primeros lugares:

1. **NVIDIA Nemotron 3 Ultra (8,3):** es el mejor equilibrio, con la calidad más alta entre los modelos gratuitos. Por eso es el modelo principal.
2. **Meta Muse Ember 1.1 (8,0):** buena calidad, gratuito y con buena latencia. Funciona bien como respaldo.
3. **ScaleDown Toolcall Fast (7,7):** menor calidad general, pero rápido y gratuito, ideal para tareas de llamadas a herramientas.

**Efecto del cambio de pesos:** al reducir el peso del costo (de 40 % a 30 %) y subir calidad y privacidad, la distancia frente a los modelos comerciales y autoalojados se reduce (Claude Sonnet y Qwen3 quedan en 7,3), pero no es suficiente para superar a los modelos seleccionados, que mantienen su ventaja gracias al costo cero.

**Limitación:** la principal debilidad de los modelos elegidos es la privacidad (5/10). Se compensa controlando desde el código los parámetros y los datos que se envían, y no se recomienda usarlos con información sensible. Si ese requisito aumentara, la alternativa natural sería migrar a un modelo autoalojado como Qwen3 32B.