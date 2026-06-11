/* ============================================================
   Escalas de Valoración Geriátrica Integral - IMSS
   SPA estática · datos + ruteo + scoring
   ============================================================ */

const CATEGORIES = {
  funcional:    { label: 'Valoración funcional',          color: '#0f766e', bg: '#ecfdf5' },
  cognitiva:    { label: 'Valoración cognitiva',          color: '#7c3aed', bg: '#f5f3ff' },
  afectiva:     { label: 'Mental / psico-afectiva',       color: '#db2777', bg: '#fdf2f8' },
  nutricional:  { label: 'Valoración nutricional',        color: '#ea580c', bg: '#fff7ed' },
  social:       { label: 'Funcionalidad social',          color: '#0ea5e9', bg: '#f0f9ff' },
  cuidador:     { label: 'Sobrecarga del cuidador',       color: '#b45309', bg: '#fef3c7' },
  riesgo:       { label: 'Valoración de riesgos',         color: '#dc2626', bg: '#fef2f2' },
};

/* ----------- Helpers para definir preguntas rápido ----------- */
const opt = (label, value) => ({ label, value });
const yesNo = (yesValue = 1, noValue = 0) => [opt('Sí', yesValue), opt('No', noValue)];

/* ============================================================
   ESCALAS
   ============================================================ */
const SCALES = {
  /* ---------- BARTHEL ---------- */
  barthel: {
    id: 'barthel',
    category: 'funcional',
    title: 'Índice de Barthel modificado',
    subtitle: 'Actividades básicas de la vida diaria (Shah et al.)',
    instructions: 'Seleccione la opción que mejor describe el desempeño del paciente en cada actividad. Al final se suma para obtener el grado funcional.',
    source: 'Adaptado de Baztán JJ, Pérez del Molino J, Alarcón T, et al. Índice de Barthel.',
    sections: [{
      title: 'Actividades evaluadas',
      questions: (() => {
        const items = [
          ['Aseo personal',           [0,1,3,4,5]],
          ['Bañarse',                 [0,1,3,4,5]],
          ['Comer',                   [0,2,5,8,10]],
          ['Usar el W.C.',            [0,2,5,8,10]],
          ['Subir escaleras',         [0,2,5,8,10]],
          ['Vestirse',                [0,2,5,8,10]],
          ['Control de heces',        [0,2,5,8,10]],
          ['Control de orina',        [0,2,5,8,10]],
          ['Desplazarse',             [0,3,8,12,15]],
          ['Traslado silla / cama',   [0,3,8,12,15]],
        ];
        const labels = [
          'Incapaz de hacerlo',
          'Intenta pero es inseguro',
          'Cierta ayuda necesaria',
          'Mínima ayuda necesaria',
          'Totalmente independiente'
        ];
        return items.map(([title, vals]) => ({
          title,
          options: vals.map((v,i) => opt(labels[i], v))
        }));
      })()
    }],
    interpret: (s) => {
      if (s >= 100) return { level: 'success', label: 'Independencia', detail: '> 100 pts' };
      if (s >= 91)  return { level: 'success', label: 'Dependencia leve', detail: '91 – 99 pts' };
      if (s >= 61)  return { level: 'warning', label: 'Dependencia moderada', detail: '61 – 90 pts' };
      if (s >= 21)  return { level: 'danger',  label: 'Dependencia severa', detail: '21 – 60 pts' };
      return { level: 'danger', label: 'Dependencia total', detail: '0 – 20 pts' };
    },
    cutoffs: [
      { label: 'Independencia',         range: '> 100' },
      { label: 'Dependencia leve',      range: '91 – 99' },
      { label: 'Dependencia moderada',  range: '61 – 90' },
      { label: 'Dependencia severa',    range: '21 – 60' },
      { label: 'Dependencia total',     range: '0 – 20' },
    ]
  },

  /* ---------- LAWTON ---------- */
  lawton: {
    id: 'lawton',
    category: 'funcional',
    title: 'Escala de Lawton y Brody',
    subtitle: 'Actividades instrumentales de la vida diaria',
    instructions: 'Seleccione la respuesta que más se acerca a la situación del paciente. La puntuación máxima es 5 y refleja autonomía completa.',
    source: 'Lawton MP, Brody EM. Gerontologist 1969; 9:179-186.',
    sections: [{
      title: 'Actividades instrumentales',
      questions: [
        { title: 'Capacidad para usar el teléfono', options: [
          opt('Utiliza el teléfono por iniciativa propia', 1),
          opt('Es capaz de marcar bien algunos números familiares', 1),
          opt('Es capaz de contestar el teléfono, pero no marcar', 1),
          opt('No utiliza el teléfono', 0),
        ]},
        { title: 'Usa medios de transporte', options: [
          opt('Viaja solo en transporte público o conduce su propio coche', 1),
          opt('Es capaz de tomar un taxi, pero no usa otro medio de transporte', 1),
          opt('Viaja en transporte público acompañado', 1),
          opt('Utiliza taxi o automóvil con ayuda de otros o no viaja', 0),
        ]},
        { title: 'Hacer compras', options: [
          opt('Realiza todas sus compras en forma independiente', 1),
          opt('Realiza independientemente pequeñas compras', 0),
          opt('Necesita ir acompañado para realizar cualquier compra', 0),
          opt('Totalmente incapaz de comprar', 0),
        ]},
        { title: 'Responsabilidad respecto a su medicación', options: [
          opt('Capaz de tomar su medicación a la hora y dosis correcta', 1),
          opt('Toma su medicación si la dosis es preparada previamente', 0),
          opt('No es capaz de tomar su medicación', 0),
        ]},
        { title: 'Manejo de sus asuntos económicos', options: [
          opt('Se encarga de sus asuntos económicos por sí solo', 1),
          opt('Requiere ayuda para compras, pagos en bancos u otros servicios', 1),
          opt('Incapaz de manejar dinero', 0),
        ]},
      ]
    }],
    interpret: (s) => {
      if (s >= 5) return { level: 'success', label: 'Autónomo', detail: '5 pts' };
      if (s === 4) return { level: 'info', label: 'Dependencia leve', detail: '4 pts' };
      if (s >= 2)  return { level: 'warning', label: 'Dependencia moderada', detail: '2 – 3 pts' };
      if (s === 1) return { level: 'danger', label: 'Dependencia grave', detail: '1 pt' };
      return { level: 'danger', label: 'Dependencia total', detail: '0 pts' };
    },
    cutoffs: [
      { label: 'Autónomo', range: '5' },
      { label: 'Dependencia leve', range: '4' },
      { label: 'Dependencia moderada', range: '2 – 3' },
      { label: 'Dependencia grave', range: '1' },
      { label: 'Dependencia total', range: '0' },
    ]
  },

  /* ---------- TINETTI MARCHA ---------- */
  tinetti_marcha: {
    id: 'tinetti_marcha',
    category: 'funcional',
    title: 'Tinetti — Marcha',
    subtitle: 'Evaluación de la marcha (12 puntos)',
    instructions: 'Pida al paciente que se pare y camine por un pasillo de 3 m, dé la vuelta y regrese usando sus ayudas habituales. Observe cada ítem y registre la puntuación.',
    source: 'Tinetti M. J Am Geriatr Soc 1986; 34:119-126.',
    sections: [{
      title: 'Marcha',
      questions: [
        { title: 'Iniciación de la marcha', options: [
          opt('Algunas vacilaciones o múltiples intentos para iniciar', 0),
          opt('No vacila', 1),
        ]},
        { title: 'Longitud del paso — pie derecho', help: 'Sobrepasar el pie izquierdo', options: [
          opt('No sobrepasa el pie izquierdo con el paso', 0),
          opt('Sobrepasa el pie izquierdo', 1),
        ]},
        { title: 'Altura del paso — pie derecho', options: [
          opt('El pie derecho no se separa del piso completamente', 0),
          opt('El pie derecho se separa completamente del piso', 1),
        ]},
        { title: 'Longitud del paso — pie izquierdo', options: [
          opt('No sobrepasa el pie derecho con el paso', 0),
          opt('Sobrepasa el pie derecho', 1),
        ]},
        { title: 'Altura del paso — pie izquierdo', options: [
          opt('El pie izquierdo no se separa del piso completamente', 0),
          opt('El pie izquierdo se separa completamente del piso', 1),
        ]},
        { title: 'Simetría del paso', options: [
          opt('La longitud de los pasos no es igual', 0),
          opt('La longitud parece igual', 1),
        ]},
        { title: 'Fluidez del paso', options: [
          opt('Paradas entre los pasos', 0),
          opt('Los pasos parecen continuos', 1),
        ]},
        { title: 'Trayectoria', help: 'Observar el trazado de uno de los pies', options: [
          opt('Desviación grave de la trayectoria', 0),
          opt('Leve/moderada desviación o usa ayuda para mantener la trayectoria', 1),
          opt('Sin desviación ni uso de ayudas', 2),
        ]},
        { title: 'Tronco', options: [
          opt('Balanceo marcado o uso de ayudas', 0),
          opt('No balancea pero flexiona rodillas/espalda o separa los brazos', 1),
          opt('No balancea, no flexiona, ni usa ayudas al caminar', 2),
        ]},
        { title: 'Postura al caminar', options: [
          opt('Talones separados', 0),
          opt('Talones casi juntos al caminar', 1),
        ]},
      ]
    }],
    interpret: (s) => ({ level: 'info', label: `${s} / 12 puntos`, detail: 'Sume con el equilibrio para riesgo de caída' }),
    cutoffs: [
      { label: 'Puntuación máxima de marcha', range: '12' },
      { label: 'Combinar con Tinetti — equilibrio', range: 'Marcha + Equilibrio' },
    ]
  },

  /* ---------- TINETTI EQUILIBRIO ---------- */
  tinetti_equilibrio: {
    id: 'tinetti_equilibrio',
    category: 'funcional',
    title: 'Tinetti — Equilibrio',
    subtitle: 'Evaluación del equilibrio (16 puntos)',
    instructions: 'Coloque una silla dura y sin brazos contra la pared. Pida al paciente realizar las maniobras y registre la puntuación.',
    source: 'Tinetti M. J Am Geriatr Soc 1986; 34:119-126.',
    sections: [{
      title: 'Equilibrio',
      questions: [
        { title: 'Equilibrio sentado', options: [
          opt('Se inclina o se desliza en la silla', 0),
          opt('Se mantiene seguro', 1),
        ]},
        { title: 'Levantarse', options: [
          opt('Incapaz sin ayuda', 0),
          opt('Capaz pero usa los brazos para ayudarse', 1),
          opt('Capaz sin usar los brazos', 2),
        ]},
        { title: 'Intentos para levantarse', options: [
          opt('Incapaz sin ayuda', 0),
          opt('Capaz pero necesita más de un intento', 1),
          opt('Capaz de levantarse en un intento', 2),
        ]},
        { title: 'Equilibrio en bipedestación', options: [
          opt('Inestable', 0),
          opt('Estable con apoyo amplio (talones > 10 cm), usa bastón', 1),
          opt('Estable sin andador u otros apoyos', 2),
        ]},
        { title: 'Empujar', help: 'Paciente erecto con pies juntos, empujar esternón 3 veces', options: [
          opt('Empieza a caerse', 0),
          opt('Se tambalea, se agarra, pero se mantiene', 1),
          opt('Estable', 2),
        ]},
        { title: 'Ojos cerrados', options: [
          opt('Inestable', 0),
          opt('Estable', 1),
        ]},
        { title: 'Vuelta de 360° — pasos', options: [
          opt('Pasos discontinuos', 0),
          opt('Pasos continuos', 1),
        ]},
        { title: 'Vuelta de 360° — estabilidad', options: [
          opt('Inestable, se tambalea o se agarra', 0),
          opt('Estable', 1),
        ]},
        { title: 'Sentarse', options: [
          opt('Inseguro, calcula mal la distancia, cae en la silla', 0),
          opt('Usa los brazos o el movimiento es brusco', 1),
          opt('Seguro, movimiento suave', 2),
        ]},
        { title: 'Se agacha (para recoger un objeto del piso)', options: [
          opt('Incapaz o se tambalea', 0),
          opt('Capaz pero requiere más de un intento para enderezarse', 1),
          opt('Capaz y firme', 2),
        ]},
      ]
    }],
    interpret: (s) => ({ level: 'info', label: `${s} / 16 puntos`, detail: 'Sume con la marcha para riesgo de caída (máx. 28)' }),
    cutoffs: [
      { label: 'Riesgo alto de caída',  range: '< 19' },
      { label: 'Riesgo moderado',       range: '19 – 23' },
      { label: 'Riesgo mínimo',         range: '24 – 28' },
    ]
  },

  /* ---------- MMSE FOLSTEIN ---------- */
  folstein: {
    id: 'folstein',
    category: 'cognitiva',
    title: 'Mini-Mental de Folstein (MMSE)',
    subtitle: 'Examen breve del estado mental — 30 puntos',
    instructions: 'Marque cada ítem como acertado o no. La puntuación máxima es 30.',
    source: 'Folstein MF, Folstein SE, McHugh PR. J Psychiatr Res 1975; 12:189-198.',
    sections: [
      {
        title: '1. Orientación en tiempo',
        description: 'Pregunte por día, fecha y estación. Un punto por respuesta correcta.',
        questions: [
          { title: 'Día de la semana',  options: yesNo() },
          { title: 'Día del mes',       options: yesNo() },
          { title: 'Mes del año',       options: yesNo() },
          { title: 'Año',               options: yesNo() },
          { title: 'Estación del año',  options: yesNo() },
        ]
      },
      {
        title: '2. Orientación en lugar',
        description: 'Un punto por cada respuesta correcta.',
        questions: [
          { title: '¿En qué lugar estamos? (clínica, hospital…)', options: yesNo() },
          { title: '¿En qué calle o avenida?', options: yesNo() },
          { title: '¿En qué ciudad?',            options: yesNo() },
          { title: '¿En qué colonia o municipio?', options: yesNo() },
          { title: '¿En qué país?',              options: yesNo() },
        ]
      },
      {
        title: '3. Registro de 3 palabras',
        description: 'Solicite repetir y aprenderse las palabras (Perro, Casa, Coche).',
        questions: [
          { title: 'Perro', options: yesNo() },
          { title: 'Casa',  options: yesNo() },
          { title: 'Coche', options: yesNo() },
        ]
      },
      {
        title: '4. Atención y cálculo',
        description: 'Restas seriadas de 3 en 3 desde 30 (5 restas). Un punto por cada respuesta correcta.',
        questions: [
          { title: '30 − 3 = 27', options: yesNo() },
          { title: '27 − 3 = 24', options: yesNo() },
          { title: '24 − 3 = 21', options: yesNo() },
          { title: '21 − 3 = 18', options: yesNo() },
          { title: '18 − 3 = 15', options: yesNo() },
        ]
      },
      {
        title: '5. Memoria',
        description: '¿Recuerda las tres palabras que le dije antes?',
        questions: [
          { title: 'Perro', options: yesNo() },
          { title: 'Casa',  options: yesNo() },
          { title: 'Coche', options: yesNo() },
        ]
      },
      {
        title: '6. Nominación',
        description: 'Muestre dos objetos: lápiz y cuaderno.',
        questions: [
          { title: 'Lápiz',    options: yesNo() },
          { title: 'Cuaderno', options: yesNo() },
        ]
      },
      {
        title: '7. Repetición',
        questions: [
          { title: 'Repite correctamente: "Cuatro aves en un corral"', options: yesNo() },
        ]
      },
      {
        title: '8. Comprensión',
        description: 'Orden: tome este papel, dóblelo en dos y métalo en su bolsa.',
        questions: [
          { title: 'Toma el papel',       options: yesNo() },
          { title: 'Lo dobla en dos',     options: yesNo() },
          { title: 'Lo mete en la bolsa', options: yesNo() },
        ]
      },
      {
        title: '9. Lectura',
        questions: [
          { title: 'Lee "Abra la boca" y ejecuta la acción', options: yesNo() },
        ]
      },
      {
        title: '10. Escritura',
        questions: [
          { title: 'Escribe una oración con sujeto y predicado', options: yesNo() },
        ]
      },
      {
        title: '11. Dibujo',
        description: 'Se considera correcto si las dos figuras tienen 5 lados y en el cruce se observan 4 lados.',
        questions: [
          { title: 'Copia correctamente el dibujo (pentágonos cruzados)', options: yesNo() },
        ]
      },
    ],
    interpret: (s) => {
      if (s > 24) return { level: 'success', label: 'Normal', detail: '> 24 pts' };
      if (s >= 19) return { level: 'info', label: 'Deterioro leve', detail: '19 – 23 pts' };
      if (s >= 14) return { level: 'warning', label: 'Deterioro moderado', detail: '14 – 18 pts' };
      return { level: 'danger', label: 'Deterioro grave', detail: '< 14 pts' };
    },
    cutoffs: [
      { label: 'Normal',              range: '> 24' },
      { label: 'Deterioro leve',      range: '19 – 23' },
      { label: 'Deterioro moderado',  range: '14 – 18' },
      { label: 'Deterioro grave',     range: '< 14' },
    ]
  },

  /* ---------- YESAVAGE ---------- */
  yesavage: {
    id: 'yesavage',
    category: 'afectiva',
    title: 'Escala de Yesavage reducida',
    subtitle: 'Depresión geriátrica (GDS-15)',
    instructions: 'Marque la respuesta del paciente. No deje preguntas sin contestar.',
    source: 'Sheikh JI, Yesavage JA. GDS reducida.',
    sections: [{
      title: 'Estado anímico',
      questions: [
        { title: '¿Está satisfecho con su vida?', options: [opt('Sí',0), opt('No',1)] },
        { title: '¿Ha renunciado a muchas actividades?', options: yesNo() },
        { title: '¿Siente que su vida está vacía?', options: yesNo() },
        { title: '¿Se encuentra a menudo aburrido/a?', options: yesNo() },
        { title: '¿Tiene a menudo buen ánimo?', options: [opt('Sí',0), opt('No',1)] },
        { title: '¿Teme que algo malo le pase?', options: yesNo() },
        { title: '¿Se siente feliz muchas veces?', options: [opt('Sí',0), opt('No',1)] },
        { title: '¿Se siente a menudo abandonado/a?', options: yesNo() },
        { title: '¿Prefiere quedarse en casa a salir?', options: yesNo() },
        { title: '¿Cree tener más problemas de memoria que los demás?', options: yesNo() },
        { title: '¿Piensa que es maravilloso vivir?', options: [opt('Sí',0), opt('No',1)] },
        { title: '¿Le cuesta iniciar nuevos proyectos?', options: yesNo() },
        { title: '¿Se siente lleno/a de energía?', options: [opt('Sí',0), opt('No',1)] },
        { title: '¿Siente que su situación es desesperada?', options: yesNo() },
        { title: '¿Cree que mucha gente está mejor que usted?', options: yesNo() },
      ]
    }],
    interpret: (s) => {
      if (s <= 5)  return { level: 'success', label: 'Normal',                 detail: '0 – 5 pts' };
      if (s <= 9)  return { level: 'warning', label: 'Depresión leve',         detail: '6 – 9 pts' };
      return       { level: 'danger',  label: 'Depresión establecida',  detail: '≥ 10 pts' };
    },
    cutoffs: [
      { label: 'Normal',                range: '0 – 5' },
      { label: 'Depresión leve',        range: '6 – 9' },
      { label: 'Depresión establecida', range: '≥ 10' },
    ]
  },

  /* ---------- CAM ---------- */
  cam: {
    id: 'cam',
    category: 'cognitiva',
    title: 'CAM — Confusion Assessment Method',
    subtitle: 'Tamizaje de delirium',
    instructions: 'Aplicar al familiar o cuidador del paciente. Para diagnóstico se requieren los dos primeros criterios y al menos uno de los criterios 3 o 4.',
    source: 'Inouye SK, et al. Ann Intern Med 1990; 113:941-948.',
    sections: [{
      title: 'Criterios diagnósticos',
      questions: [
        { title: '1. Comienzo agudo y curso fluctuante',
          help: '¿Cambio agudo en el estado mental habitual? ¿Fluctúa durante el día?',
          options: yesNo() },
        { title: '2. Alteración de la atención',
          help: '¿Se distrae con facilidad o tiene dificultad para seguir una conversación?',
          options: yesNo() },
        { title: '3. Pensamiento desorganizado',
          help: 'Divagaciones, conversación incoherente, ideas ilógicas o difusas, confunde personas.',
          options: yesNo() },
        { title: '4. Nivel de conciencia alterado',
          help: 'Hiperalerta, letárgico, estupor o coma (cualquier valor distinto a "alerta normal").',
          options: yesNo() },
      ]
    }],
    interpret: (s, ans) => {
      // ans index: 0=criterio1, 1=criterio2, 2=criterio3, 3=criterio4
      const c1 = ans[0] === 1, c2 = ans[1] === 1, c3 = ans[2] === 1, c4 = ans[3] === 1;
      if (c1 && c2 && (c3 || c4)) {
        return { level: 'danger', label: 'Delirium presente', detail: 'Cumple criterios 1 + 2 y (3 o 4)' };
      }
      return { level: 'success', label: 'Delirium ausente', detail: 'No cumple criterios diagnósticos' };
    },
    customScore: (ans) => ans.filter(a => a === 1).length, // mostrar criterios positivos
    scoreLabel: 'CRITERIOS',
    cutoffs: [
      { label: 'Criterios necesarios', range: '1 + 2 y (3 ó 4)' },
    ]
  },

  /* ---------- MNA ---------- */
  mna: {
    id: 'mna',
    category: 'nutricional',
    title: 'Mini Nutritional Assessment',
    subtitle: 'Tamiz nutricional (MNA breve)',
    instructions: 'Seleccione la opción correspondiente para cada ítem. La puntuación total máxima es 14.',
    source: 'Vellas B, et al. J Nutr Health Aging 2006; 10:456-465.',
    sections: [{
      title: 'Cribado nutricional',
      questions: [
        { title: 'a) ¿Ha perdido el apetito en los últimos 3 meses?', options: [
          opt('Ha comido mucho menos', 0),
          opt('Ha comido menos', 1),
          opt('Ha comido igual', 2),
        ]},
        { title: 'b) Pérdida reciente de peso (< 3 meses)', options: [
          opt('Pérdida mayor a 3 kg', 0),
          opt('No lo sabe', 1),
          opt('Pérdida de 1 a 3 kg', 2),
          opt('No hay pérdida de peso', 3),
        ]},
        { title: 'c) Movilidad', options: [
          opt('De la cama al sillón', 0),
          opt('Autonomía en el interior', 1),
          opt('Sale del domicilio', 2),
        ]},
        { title: 'd) Enfermedad aguda o estrés en los últimos 3 meses', options: [
          opt('Sí', 0),
          opt('No', 2),
        ]},
        { title: 'e) Problemas neuropsicológicos', options: [
          opt('Demencia o depresión grave', 0),
          opt('Demencia moderada', 1),
          opt('Sin problemas psicológicos', 2),
        ]},
        { title: 'f) Índice de masa corporal', options: [
          opt('IMC < 19', 0),
          opt('IMC 19 – 21', 1),
          opt('IMC 21 – 23', 2),
          opt('IMC > 23', 3),
        ]},
      ]
    }],
    interpret: (s) => {
      if (s >= 12) return { level: 'success', label: 'Estado nutricional normal', detail: '12 – 14 pts' };
      if (s >= 8)  return { level: 'warning', label: 'Riesgo de malnutrición', detail: '8 – 11 pts' };
      return        { level: 'danger',  label: 'Malnutrición', detail: '0 – 7 pts' };
    },
    cutoffs: [
      { label: 'Estado normal',        range: '12 – 14' },
      { label: 'Riesgo malnutrición',  range: '8 – 11' },
      { label: 'Malnutrición',         range: '0 – 7' },
    ]
  },

  /* ---------- DÍAZ VEIGA (RED SOCIAL) ---------- */
  diaz: {
    id: 'diaz',
    category: 'social',
    title: 'Escala de Díaz Veiga',
    subtitle: 'Funcionalidad de la red social',
    instructions: 'Conteste cada ítem. Los ítems demográficos no suman puntaje; los de relaciones (cónyuge, hijos, familiares y amigos) suman para obtener el total.',
    source: 'Adaptado de Barrón A. Apoyo social. Madrid: Siglo XXI, 1996.',
    sections: [
      {
        title: 'Datos demográficos',
        description: 'No suman puntaje; orientan la valoración.',
        questions: [
          { title: '1. Estado civil', noScore: true, options: [
            opt('Casado/a', 0), opt('Unión libre', 0), opt('Soltero/a', 0), opt('Viudo/a', 0),
          ]},
          { title: '2. ¿Tiene hijos?',                  noScore: true, options: yesNo(0,0) },
          { title: '3. ¿Tiene parientes (sobrinos, hermanos, primos…)?', noScore: true, options: yesNo(0,0) },
          { title: '4. ¿Tiene relación con amigos?',    noScore: true, options: yesNo(0,0) },
        ]
      },
      ...['Cónyuge','Hijos','Familiares próximos','Amigos'].map(grupo => ({
        title: grupo,
        questions: [
          { title: `¿Con qué frecuencia ve y habla con ${grupo.toLowerCase()}?`, options: [
            opt('Menos de una vez al mes', 1),
            opt('Una o dos veces al mes', 2),
            opt('Una vez a la semana o más', 3),
          ]},
          { title: `¿Qué tipo de apoyo le proporciona ${grupo.toLowerCase()}?`, options: [
            opt('Apoyo emocional', 1),
            opt('Apoyo instrumental', 2),
            opt('Apoyo emocional e instrumental', 3),
          ]},
          { title: `¿Qué tan satisfecho está con la relación con ${grupo.toLowerCase()}?`, options: [
            opt('Nada', 1),
            opt('Poco', 2),
            opt('Mucho', 3),
          ]},
        ]
      })),
    ],
    interpret: (s) => {
      if (s >= 25) return { level: 'success', label: 'Apoyo funcional', detail: '> 25 pts' };
      if (s >= 13) return { level: 'warning', label: 'Algún apoyo', detail: '13 – 24 pts' };
      return        { level: 'danger',  label: 'Apoyo nulo', detail: '≤ 12 pts' };
    },
    cutoffs: [
      { label: 'Apoyo nulo',       range: '≤ 12' },
      { label: 'Algún apoyo',      range: '13 – 24' },
      { label: 'Apoyo funcional',  range: '> 25' },
    ]
  },

  /* ---------- ZARIT ---------- */
  zarit: {
    id: 'zarit',
    category: 'cuidador',
    title: 'Escala de Zarit',
    subtitle: 'Sobrecarga del cuidador',
    instructions: 'Cada ítem se valora con: 0 = Nunca · 1 = Casi nunca · 2 = A veces · 3 = Bastantes veces · 4 = Casi siempre.',
    source: 'Zarit SH, et al. Gerontologist 1980; 20:649-655.',
    sections: [{
      title: '22 reactivos',
      questions: [
        '¿Siente que su familiar solicita más ayuda de la que realmente necesita?',
        '¿Siente que debido al tiempo que dedica a su familiar ya no dispone de tiempo suficiente para usted?',
        '¿Se siente tenso cuando tiene que cuidar a su familiar y atender otras responsabilidades?',
        '¿Se siente avergonzado/a por la conducta de su familiar?',
        '¿Se siente enfadado/a cuando está cerca de su familiar?',
        '¿Cree que la situación actual afecta de manera negativa su relación con amigos y otros familiares?',
        '¿Siente temor por el futuro que le espera a su familiar?',
        '¿Siente que su familiar depende de usted?',
        '¿Se siente agobiado/a cuando tiene que estar cerca de su familiar?',
        '¿Siente que su salud se ha resentido por cuidar a su familiar?',
        '¿Siente que no tiene la vida privada que desearía debido a su familiar?',
        '¿Cree que su vida social se ha visto afectada por cuidar a su familiar?',
        '¿Se siente incómodo/a para invitar amigos a casa a causa de su familiar?',
        '¿Cree que su familiar espera que usted le cuide como si fuera la única persona con la que puede contar?',
        '¿Cree que no dispone de dinero suficiente para cuidar a su familiar además de sus otros gastos?',
        '¿Siente que será incapaz de cuidar a su familiar por mucho más tiempo?',
        '¿Siente que ha perdido el control sobre su vida desde que la enfermedad de su familiar se manifestó?',
        '¿Desearía poder encargar el cuidado de su familiar a otras personas?',
        '¿Se siente inseguro/a de lo que debe hacer con su familiar?',
        '¿Siente que debería hacer más de lo que hace por su familiar?',
        '¿Cree que podría hacer más por su familiar de lo que hace ahora?',
        'En general: ¿se siente muy sobrecargado/a por tener que cuidar de su familiar?',
      ].map(q => ({
        title: q,
        options: [
          opt('0 · Nunca', 0),
          opt('1 · Casi nunca', 1),
          opt('2 · A veces', 2),
          opt('3 · Bastantes veces', 3),
          opt('4 · Casi siempre', 4),
        ]
      }))
    }],
    interpret: (s) => {
      if (s < 46) return { level: 'success', label: 'No sobrecarga', detail: '< 46 pts' };
      if (s <= 56) return { level: 'warning', label: 'Sobrecarga leve', detail: '46 – 56 pts' };
      return       { level: 'danger',  label: 'Sobrecarga intensa', detail: '> 56 pts' };
    },
    cutoffs: [
      { label: 'No sobrecarga',     range: '< 46' },
      { label: 'Sobrecarga',        range: '46 – 56' },
      { label: 'Sobrecarga intensa',range: '> 56' },
    ]
  },

  /* ---------- BRADEN ---------- */
  braden: {
    id: 'braden',
    category: 'riesgo',
    title: 'Escala de Braden',
    subtitle: 'Riesgo de úlceras por presión',
    instructions: 'Marque la opción correspondiente a cada factor. Sume el total para obtener el nivel de riesgo (6 – 23).',
    source: 'Pancorbo-Hidalgo PL, et al. J Adv Nurs 2006; 54(1):94-110.',
    sections: [{
      title: 'Factores de riesgo',
      questions: [
        { title: 'Percepción sensorial', options: [
          opt('Completamente limitado', 1),
          opt('Muy limitado', 2),
          opt('Ligeramente limitado', 3),
          opt('Sin limitación', 4),
        ]},
        { title: 'Humedad', options: [
          opt('Completamente húmedo', 1),
          opt('A menudo húmedo', 2),
          opt('Ocasionalmente húmedo', 3),
          opt('Raramente húmedo', 4),
        ]},
        { title: 'Actividad', options: [
          opt('Encamado', 1),
          opt('En silla', 2),
          opt('Deambula ocasionalmente', 3),
          opt('Deambulación frecuente', 4),
        ]},
        { title: 'Movilidad', options: [
          opt('Completamente limitada', 1),
          opt('Muy limitada', 2),
          opt('Ligeramente limitada', 3),
          opt('Sin limitación', 4),
        ]},
        { title: 'Nutrición', options: [
          opt('Muy pobre', 1),
          opt('Probablemente inadecuada', 2),
          opt('Adecuada', 3),
          opt('Excelente', 4),
        ]},
        { title: 'Roce y peligro de lesión', options: [
          opt('Problema', 1),
          opt('Problema potencial', 2),
          opt('No existe problema aparente', 3),
        ]},
      ]
    }],
    interpret: (s) => {
      if (s <= 12) return { level: 'danger',  label: 'Alto riesgo',    detail: '6 – 12 pts · Rojo' };
      if (s <= 18) return { level: 'warning', label: 'Mediano riesgo', detail: '13 – 18 pts · Amarillo' };
      return        { level: 'success', label: 'Bajo riesgo',   detail: '19 – 23 pts · Verde' };
    },
    cutoffs: [
      { label: 'Alto riesgo (Rojo)',       range: '6 – 12' },
      { label: 'Mediano riesgo (Amarillo)',range: '13 – 18' },
      { label: 'Bajo riesgo (Verde)',      range: '19 – 23' },
    ]
  },

  /* ---------- CAÍDAS ---------- */
  caidas: {
    id: 'caidas',
    category: 'riesgo',
    title: 'Valoración de riesgo de caídas',
    subtitle: 'Pacientes hospitalizados',
    instructions: 'Marque cada factor de riesgo presente. Si no hay factores, seleccione "Paciente sin factores de riesgo".',
    source: 'Secretaría de Salud · Protocolo para la prevención de caídas en pacientes hospitalizados.',
    sections: [{
      title: 'Factores de riesgo',
      multi: true,
      questions: [
        { title: 'Limitación física', options: [opt('Presente', 2), opt('Ausente', 0)] },
        { title: 'Estado mental alterado', options: [opt('Presente', 3), opt('Ausente', 0)] },
        { title: 'Tratamiento farmacológico que implica riesgos', options: [opt('Presente', 2), opt('Ausente', 0)] },
        { title: 'Problemas de idioma o socioculturales', options: [opt('Presente', 2), opt('Ausente', 0)] },
        { title: 'Paciente sin factores de riesgo', options: [opt('Sí', 1), opt('No', 0)] },
      ]
    }],
    interpret: (s) => {
      if (s >= 4) return { level: 'danger',  label: 'Alto riesgo',    detail: '4 – 10 pts · Rojo' };
      if (s >= 2) return { level: 'warning', label: 'Mediano riesgo', detail: '2 – 3 pts · Amarillo' };
      return       { level: 'success', label: 'Bajo riesgo',   detail: '0 – 1 pts · Verde' };
    },
    cutoffs: [
      { label: 'Alto riesgo (Rojo)',       range: '4 – 10' },
      { label: 'Mediano riesgo (Amarillo)',range: '2 – 3' },
      { label: 'Bajo riesgo (Verde)',      range: '0 – 1' },
    ]
  },

  /* ---------- FRAGILIDAD ENSRUD ---------- */
  fragilidad: {
    id: 'fragilidad',
    category: 'riesgo',
    title: 'Criterios de Ensrud',
    subtitle: 'Fenotipo de síndrome de fragilidad',
    instructions: 'A cada criterio asigne 1 punto si es positivo y 0 si es negativo. Total: 0 = robusto, 1 = pre-frágil, 2 – 3 = frágil.',
    source: 'Ensrud K, et al. Arch Intern Med 2008; 168(4):382-389.',
    sections: [{
      title: 'Criterios',
      questions: [
        { title: '1. Pérdida de peso ≥ 5 % en los últimos 3 años', options: yesNo() },
        { title: '2. Incapacidad para levantarse de una silla 5 veces sin emplear los brazos', options: yesNo() },
        { title: '3. Pobre energía', help: 'Respuesta negativa a: "¿Se siente usted lleno de energía?"', options: yesNo() },
      ]
    }],
    interpret: (s) => {
      if (s === 0) return { level: 'success', label: 'Paciente robusto',   detail: '0 pts' };
      if (s === 1) return { level: 'warning', label: 'Paciente pre-frágil', detail: '1 pt' };
      return        { level: 'danger',  label: 'Paciente frágil',     detail: '2 – 3 pts' };
    },
    cutoffs: [
      { label: 'Robusto',    range: '0' },
      { label: 'Pre-frágil', range: '1' },
      { label: 'Frágil',     range: '2 – 3' },
    ]
  },

  /* ---------- DOLOR ---------- */
  dolor: {
    id: 'dolor',
    category: 'riesgo',
    title: 'Valoración del dolor',
    subtitle: 'Escala numérica + observacional para deterioro cognitivo',
    instructions: 'Use la escala numérica para pacientes que se comunican verbalmente. Para pacientes con deterioro cognitivo aplique la observación de conductas.',
    source: 'Fernández-Rincón CF. Dolor en el adulto mayor. Ed. Guadalupe, Colombia, 2007.',
    sections: [
      {
        title: 'Escala numérica (EVA 0 – 10)',
        description: 'Pregunte al paciente: en una escala del 0 al 10 cómo describiría su dolor.',
        questions: [
          { title: 'Intensidad reportada por el paciente', type: 'range', min: 0, max: 10, step: 1 },
        ]
      },
      {
        title: 'Observación conductual (deterioro cognitivo)',
        description: 'Observe al paciente y otorgue 0, 1 o 2 puntos a cada conducta.',
        questions: [
          { title: 'Respiración', options: [
            opt('Normal', 0),
            opt('Respiración ocasionalmente laboriosa / periodos cortos de hiperventilación', 1),
            opt('Respiración laboriosa / hiperventilación / Cheyne-Stokes', 2),
          ]},
          { title: 'Vocalización negativa', options: [
            opt('Ninguna', 0),
            opt('Quejidos o gemidos ocasionales / habla negativa baja', 1),
            opt('Llamadas agitadas repetidas / gemidos altos / llanto', 2),
          ]},
          { title: 'Expresión facial', options: [
            opt('Sonriente o inexpresiva', 0),
            opt('Triste, asustado, ceño fruncido', 1),
            opt('Muecas de dolor', 2),
          ]},
          { title: 'Lenguaje corporal', options: [
            opt('Relajado', 0),
            opt('Tenso, paso angustiado, inquieto', 1),
            opt('Rígido, puños cerrados, rodillas flexionadas, agresividad física', 2),
          ]},
          { title: 'Consolabilidad', options: [
            opt('No necesita consuelo', 0),
            opt('Se distrae o tranquiliza con la voz o el contacto', 1),
            opt('No se puede consolar, distraer o tranquilizar', 2),
          ]},
        ]
      }
    ],
    interpret: (s) => {
      if (s === 0) return { level: 'success', label: 'Sin dolor', detail: '0 pts' };
      if (s <= 3)  return { level: 'info',    label: 'Dolor leve', detail: '1 – 3 pts' };
      if (s <= 6)  return { level: 'warning', label: 'Dolor moderado', detail: '4 – 6 pts' };
      return        { level: 'danger',  label: 'Dolor severo', detail: '≥ 7 pts' };
    },
    cutoffs: [
      { label: 'Sin dolor',       range: '0' },
      { label: 'Dolor leve',      range: '1 – 3' },
      { label: 'Dolor moderado',  range: '4 – 6' },
      { label: 'Dolor severo',    range: '≥ 7' },
    ]
  },
};

/* ============================================================
   AGRUPACIÓN PARA HOME
   ============================================================ */
const GROUPS = [
  { key: 'funcional',   scales: ['barthel','lawton','tinetti_marcha','tinetti_equilibrio'] },
  { key: 'cognitiva',   scales: ['folstein','cam'] },
  { key: 'afectiva',    scales: ['yesavage'] },
  { key: 'nutricional', scales: ['mna'] },
  { key: 'social',      scales: ['diaz'] },
  { key: 'cuidador',    scales: ['zarit'] },
  { key: 'riesgo',      scales: ['braden','caidas','fragilidad','dolor'] },
];

const ICONS = {
  barthel:           '🧍',
  lawton:            '🏠',
  tinetti_marcha:    '🚶',
  tinetti_equilibrio:'⚖️',
  folstein:          '🧠',
  cam:               '💭',
  yesavage:          '💙',
  mna:               '🍎',
  diaz:              '👥',
  zarit:             '🤝',
  braden:            '🛏️',
  caidas:            '⚠️',
  fragilidad:        '🫧',
  dolor:             '🩹',
};

/* ============================================================
   RUTEO + RENDERIZADO
   ============================================================ */
const app = document.getElementById('app');

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

/* ---------- HOME ---------- */
function renderHome() {
  document.title = 'Escalas de Valoración Geriátrica Integral';
  const total = Object.keys(SCALES).length;
  const groupsHtml = GROUPS.map(g => {
    const cat = CATEGORIES[g.key];
    const cards = g.scales.map(sid => {
      const s = SCALES[sid];
      return `
        <a class="scale-card" href="#/scale/${s.id}"
           style="--card-accent:${cat.color}; --card-accent-bg:${cat.bg};">
          <div class="icon">${ICONS[sid] || '📋'}</div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.subtitle)}</p>
          <div class="arrow">Abrir escala →</div>
        </a>
      `;
    }).join('');
    return `
      <section class="category">
        <div class="category-header" style="border-color:${cat.color}33;">
          <h2 style="color:${cat.color}">${cat.label}</h2>
          <span>${g.scales.length} escala${g.scales.length>1?'s':''}</span>
        </div>
        <div class="grid">${cards}</div>
      </section>
    `;
  }).join('');

  app.innerHTML = `
    <section class="hero">
      <h1>Valoración Geriátrica Integral</h1>
      <p>Conjunto de escalas adaptadas por el IMSS para la evaluación funcional, cognitiva, afectiva, nutricional, social, sobrecarga del cuidador y riesgos en la persona adulta mayor.</p>
      <div class="hero-meta">
        <span>📊 ${total} escalas</span>
        <span>📱 Funciona sin conexión</span>
        <span>🖨️ Imprimible</span>
      </div>
    </section>
    ${groupsHtml}
  `;
  window.scrollTo({ top: 0 });
}

/* ---------- SCALE PAGE ---------- */
function renderScale(scaleId) {
  const scale = SCALES[scaleId];
  if (!scale) { window.location.hash = '#/'; return; }
  const cat = CATEGORIES[scale.category];
  document.title = `${scale.title} — Escalas VGI`;

  const sectionsHtml = scale.sections.map((sec, si) => {
    const qsHtml = sec.questions.map((q, qi) => {
      const qid = `q-${si}-${qi}`;
      let optsHtml;
      if (q.type === 'range') {
        const min = q.min ?? 0, max = q.max ?? 10, step = q.step ?? 1;
        optsHtml = `
          <div class="numeric-input">
            <input type="range" id="${qid}" name="${qid}" min="${min}" max="${max}" step="${step}" value="0"
                   data-section="${si}" data-question="${qi}" data-noscore="${q.noScore?'1':'0'}" />
            <div class="val" data-for="${qid}">0</div>
          </div>
        `;
      } else {
        optsHtml = `<div class="options ${q.options.length > 3 ? 'stack':''}">
          ${q.options.map((o, oi) => `
            <label class="option">
              <input type="radio" name="${qid}" value="${o.value}"
                     data-section="${si}" data-question="${qi}" data-noscore="${q.noScore?'1':'0'}" />
              <span>${escapeHtml(o.label)}</span>
              <span class="pts">${q.noScore ? '—' : (o.value >= 0 ? '+'+o.value : o.value)}</span>
            </label>
          `).join('')}
        </div>`;
      }
      return `
        <div class="question">
          <p class="q-title"><span class="q-num">${qi+1}</span> ${escapeHtml(q.title)}</p>
          ${q.help ? `<p class="q-help">${escapeHtml(q.help)}</p>`:''}
          ${optsHtml}
        </div>
      `;
    }).join('');
    return `
      <div class="section">
        <h3>${escapeHtml(sec.title)}</h3>
        ${sec.description ? `<p class="section-desc">${escapeHtml(sec.description)}</p>`:''}
        ${qsHtml}
      </div>
    `;
  }).join('');

  const cutoffsHtml = scale.cutoffs ? `
    <ul class="criteria-list" id="cutoffsList">
      ${scale.cutoffs.map(c => `<li data-label="${escapeHtml(c.label)}"><span>${escapeHtml(c.label)}</span><strong>${escapeHtml(c.range)}</strong></li>`).join('')}
    </ul>` : '';

  app.innerHTML = `
    <div class="scale-page">
      <div class="crumbs">
        <a href="#/">← Inicio</a>
        <span class="sep">/</span>
        <a href="#/" style="color:${cat.color}">${cat.label}</a>
        <span class="sep">/</span>
        <strong>${escapeHtml(scale.title)}</strong>
      </div>

      <header class="scale-header" style="border-top: 4px solid ${cat.color};">
        <span class="category-tag" style="background:${cat.bg}; color:${cat.color}">${cat.label}</span>
        <h1>${escapeHtml(scale.title)}</h1>
        <p class="subtitle">${escapeHtml(scale.subtitle)}</p>
        <div class="instructions"><strong>Instrucciones.</strong> ${escapeHtml(scale.instructions)}</div>
        <div class="patient-bar">
          <label>Paciente
            <input type="text" id="patientName" placeholder="Nombre del paciente" />
          </label>
          <label>Evaluador
            <input type="text" id="evaluatorName" placeholder="Nombre del evaluador" />
          </label>
          <label>Fecha
            <input type="date" id="evalDate" />
          </label>
        </div>
      </header>

      <section class="scale-body" id="scaleForm">${sectionsHtml}</section>

      <aside class="result-panel" id="resultPanel">
        <div class="result-grid">
          <div class="result-score">
            <div class="num" id="scoreNum">0</div>
            <span class="label" id="scoreLabel">${scale.scoreLabel || 'Puntos'}</span>
          </div>
          <div class="interp">
            <p class="interp-title">Interpretación</p>
            <p class="interp-text"><span class="badge info" id="interpBadge">—</span><span id="interpText">Responda los ítems para ver el resultado.</span></p>
            ${cutoffsHtml}
          </div>
          <div class="result-actions">
            <button class="btn outline sm" id="resetBtn" type="button">Reiniciar</button>
            <button class="btn sm" id="printBtn" type="button">Imprimir</button>
          </div>
        </div>
        <p class="small" style="color:var(--muted); margin: 14px 0 0; font-size: 0.78rem;">${escapeHtml(scale.source)}</p>
      </aside>
    </div>
  `;

  // fecha por defecto = hoy
  const dateEl = document.getElementById('evalDate');
  if (dateEl) dateEl.value = new Date().toISOString().slice(0,10);

  attachScaleHandlers(scale);
  updateScore(scale);
  window.scrollTo({ top: 0 });
}

function attachScaleHandlers(scale) {
  const form = document.getElementById('scaleForm');
  form.addEventListener('change', (e) => {
    if (e.target.matches('input[type="radio"], input[type="range"]')) {
      updateScore(scale);
    }
  });
  form.addEventListener('input', (e) => {
    if (e.target.type === 'range') {
      const val = document.querySelector(`.val[data-for="${e.target.id}"]`);
      if (val) val.textContent = e.target.value;
      updateScore(scale);
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('¿Reiniciar todas las respuestas de esta escala?')) return;
    form.querySelectorAll('input[type="radio"]').forEach(i => i.checked = false);
    form.querySelectorAll('input[type="range"]').forEach(i => {
      i.value = i.min || 0;
      const val = document.querySelector(`.val[data-for="${i.id}"]`);
      if (val) val.textContent = i.value;
    });
    updateScore(scale);
  });

  document.getElementById('printBtn').addEventListener('click', () => window.print());
}

function collectAnswers(scale) {
  const answers = [];
  let total = 0;
  scale.sections.forEach((sec, si) => {
    sec.questions.forEach((q, qi) => {
      if (q.type === 'range') {
        const el = document.querySelector(`input[type="range"][data-section="${si}"][data-question="${qi}"]`);
        const v = el ? Number(el.value) : 0;
        answers.push(v);
        if (!q.noScore) total += v;
      } else {
        const sel = document.querySelector(`input[type="radio"][data-section="${si}"][data-question="${qi}"]:checked`);
        const v = sel ? Number(sel.value) : null;
        answers.push(v);
        if (v != null && !q.noScore) total += v;
      }
    });
  });
  return { answers, total };
}

function updateScore(scale) {
  const { answers, total } = collectAnswers(scale);
  const displayScore = scale.customScore ? scale.customScore(answers) : total;
  document.getElementById('scoreNum').textContent = displayScore;

  // Determinar si hay respuestas
  const hasAny = answers.some(a => a !== null && a !== 0 || a === 0);
  const answeredCount = answers.filter(a => a !== null).length;

  const interpBadge = document.getElementById('interpBadge');
  const interpText  = document.getElementById('interpText');

  if (answeredCount === 0) {
    interpBadge.className = 'badge info';
    interpBadge.textContent = '—';
    interpText.textContent = 'Responda los ítems para ver el resultado.';
  } else {
    const r = scale.interpret(total, answers);
    interpBadge.className = `badge ${r.level}`;
    interpBadge.textContent = r.label;
    interpText.textContent = r.detail || '';
    // Resaltar el corte coincidente
    const list = document.getElementById('cutoffsList');
    if (list) {
      list.querySelectorAll('li').forEach(li => {
        li.classList.toggle('match', li.dataset.label === r.label);
      });
    }
  }
}

/* ---------- ROUTER ---------- */
function router() {
  const hash = window.location.hash || '#/';
  const m = hash.match(/^#\/scale\/(.+)$/);
  if (m) renderScale(m[1]);
  else renderHome();
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  router();
  initTheme();
});

/* ---------- THEME ---------- */
function initTheme() {
  const saved = localStorage.getItem('vgi-theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme','dark');
  document.getElementById('toggleTheme').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    if (cur === 'dark') {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('vgi-theme','light');
    } else {
      document.documentElement.setAttribute('data-theme','dark');
      localStorage.setItem('vgi-theme','dark');
    }
  });
}
