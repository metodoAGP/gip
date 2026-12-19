# GIP · Principios de desarrollo

**FIRMITAS · UTILITAS · VENUSTAS**
*Sólido por dentro. Útil en la práctica. Bello por fuera.*

Todo el diseño, desarrollo y evolución de GIP se rige por los tres principios de Vitruvio, adaptados a la arquitectura del software moderno.

## 1. Firmitas — Solidez

- Arquitectura robusta, segura, estable y escalable.
- Protección e integridad de los datos.
- Código limpio, modular y mantenible.
- Prevención de errores y duplicidades.
- Capacidad de crecimiento y evolución.
- Preservación de las funcionalidades existentes.

## 2. Utilitas — Utilidad

- Cada funcionalidad debe resolver una necesidad real.
- Simplificar los procesos de trabajo.
- Reducir tiempos, clics y acciones innecesarias.
- Priorizar la experiencia del usuario.
- Evitar funcionalidades superfluas.
- Conseguir la máxima utilidad con la mínima complejidad.

## 3. Venustas — Belleza

- Diseño elegante, limpio, moderno y profesional.
- Coherencia visual en todo el programa.
- Equilibrio, proporción y armonía visual.
- Navegación natural e intuitiva.
- Claridad, accesibilidad y legibilidad.
- La simplicidad como expresión de la elegancia.

## Protocolo obligatorio

1. **Antes** de cada implementación o modificación, evaluar cómo encaja en los tres principios.
2. **Después**, volver a evaluarla. Si algún principio no se cumple, identificar el problema y proponer una alternativa.
3. Realizar las pruebas necesarias e **informar de lo que no se haya podido verificar**.

**Jerarquía:** la belleza nunca debe comprometer la utilidad, y la utilidad nunca debe comprometer la solidez.

## Cómo se aplica en GIP (normas prácticas)

- **Datos:** todo acceso pasa por la seguridad de filas (RLS) de Supabase y por funciones con permisos comprobados. Nunca se publican claves secretas.
- **Borrados:** lo importante se puede recuperar (papelera de talleres, 90 días) y queda en el historial.
- **Cambios en la base de datos:** cada archivo SQL se puede ejecutar más de una vez sin romper nada, y se prueba antes en una copia.
- **Compatibilidad:** una página nueva sigue funcionando aunque su SQL aún no se haya ejecutado, o avisa con claridad.
- **Rendimiento:** los cálculos de muchos datos los hace la base de datos; el navegador recibe solo los totales.
- **Interfaz:** botones con nombre claro, en español, con confirmación en lo que no tiene vuelta atrás.

---
*No queremos simplemente un programa que funcione. Queremos un programa excelente en su construcción, valioso en su utilización y elegante en su presentación.*
