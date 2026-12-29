/* Buscador de las preguntas: entiende con qué tiene que ver lo escrito, no solo las letras.
 * Todo pasa acá, en el navegador: no se manda nada a ningún lado.
 *
 *   1. Cada palabra se lleva a una idea ("guita", "plata" y "dinero" son lo mismo). Aguanta
 *      tildes, faltas de ortografía, plurales, conjugaciones y palabras a medio escribir.
 *   2. Cada pregunta dice cuánto le importa cada idea, y algunas ideas juntas valen más
 *      ("no" + "abrir" es un problema al instalar).
 *   3. Antes de eso se corrigen los errores de tipeo (letras vecinas, dadas vuelta, de más, pegadas).
 *   4. Se suman las palabras que están tal cual en la pregunta o en la respuesta; las que
 *      aparecen en muchas preguntas casi no cuentan.
 *   5. Se suma lo aprendido de miles de frases de ejemplo (js/buscador-palabras.js) y sale la chance de
 *      cada pregunta. Quedan las que se acercan a la mejor; si gana "ninguna", no se muestra nada.
 *
 * Para enseñarle una palabra: sumarla en IDEAS (con * vale cualquier final) y correr
 *   node tools/aprender-buscador.js && node tools/probar-buscador.js
 * O agregar frases de ejemplo en tools/buscador-consultas.json y correr lo mismo.
 */
(function (raiz) {
  'use strict';

  var IDEAS = {
    mac: 'mac macs macos macbook* imac osx apple silicon m1 m2 m3 m4 m5 sonoma sequoia ventura tahoe macintosh maquintosh manzana manzanita dmg air hackintosh catalina monterey',
    windows: 'windows window win win10 win11 w10 w11 microsoft guindous windous surface exe',
    otroSistema: 'linux ubuntu debian fedora chromebook* chromeos intel vista xp win7 win8 arm bits 32',
    sistema: 'sistema* operativ* compatib* requisit* requerim* admit* plataforma* especificacion* so soporta* hardware disponible* funcionamiento usuarios',
    funciona: 'funciona funcionan funcionar funcionaba funcione funciono funca* anda andan andar ande sirve sirven servir corre corren correr vale banca bancar tira',
    falla: 'fall* error* problem* rompe rompio cuelg* colg* tild* trab* crash* bug* cierra congel* crashe* tira* rechaz* pantalla',
    abrir: 'abr* abre abro abri abrir abiert* inici* arranc* ejecut* lanz* entrar prend* doble clic abrirlo abrirla',
    instalar: 'instal* descarg* descarga bajar bajarla bajarlo bajo baje setup instalador ',
    aviso: 'avis* advert* advier* cartel* alert* mensaj* smartscreen gatekeeper protegi* proteg* defender ventanita navegador chrome edge confirmacion cuarentena retenid* salte* azul',
    bloquea: 'bloque* imped* deja permit* rechaz* frena* conserv* chrome quej* danad* danin* papelera',
    permiso: 'permis* autoriz* ajust* preferencias configuracion',
    miedo: 'mied* confi* desconfi* segur* insegur* riesg* peligr* temor asust* trucho trucha dud* desconfianza jodid* estafa* confianza garantiz* legitim* fiable* timo*',
    virus: 'virus malware troyan* antivirus infect* hacke* hack* espiar* spyware danino maligno',
    certificado: 'certific* firmad* firma desconocid* editor verific* reconoc* verificar notariz* identificad* origen',
    tienda: 'store tienda',
    devolver: 'devol* devuel* reembols* reintegr* refund* garant* devolv* regres* retorn* recobr*',
    arrepentir: 'arrepent* arrepient* gusto guste gusta convenc* conform* decepcion* satisf* desist* retract* equivoque equivoc* reclam* cumple* promet* error estafado estafaron',
    cancelar: 'cancel* baja darme anul* desuscrib* rescind* echar atras',
    dinero: 'plata platita dinero guita mango* peso* dolar* usd lana pasta efectivo importe luca* billete* pagado',
    recuperar: 'recuper* rescat*',
    precio: 'preci* cuesta cuestan costo* costar sale vale* valor tarif* car* barat* gast* invert* sale* gasto* cargo* arancel* beneficio* oferta* tarifario ',
    comprar: 'compr* adquir* pag* cobr* abon* tarjeta paypal transferen* descont* descuent* debit* adquis* contrat* transaccion* cliente* pagu* desembols* cobraron garpar garpe garpo garpa garpando',
    repetido: 'mensual* mes meses anual* suscri* subscri* renov* renuev* recurrent* cuota* membres* abono alquil* rent* renta perpetu* definitiv* period* automatic* recurrente* suscrito* ocult* sorpresa* caduca expira  futuras',
    gratis: 'grati* gratuit* free regal* freeware balde cortesia',
    probar: 'prob* prueb* trial demo* test* venc* expir* caduc* dia dias evalu* ensay* catar testear* test experimentar semana semanas compromiso',
    limite: 'limit* maxim* tope* restric*',
    plan: 'plan planes pro premium estudio version versiones paquete* edicion* modalidad* intermedio basica basico economic* corporativ* completo paquete membresia',
    diferencia: 'diferen* compar* distint* convien* convenir elegir elij* inclu* trae traen detalle* cual cuales alcanz* recomend*',
    empresa: 'empresa* negoci* oficin* equipo* factur* emplead* soci* agencia* corporativ* pyme* estudiante* heredar*',
    cuantas: 'cuant* cantidad numero cien',
    varias: 'dos tres cuatro cinco 2 3 4 5 vari* ambas ambos ambos otra otras mas simultane* compart* famili* amig* herman* novi* hij*',
    compu: 'note compu* ordenador* pc pcs notebook* laptop* maquin* portatil* dispositivo* netbook* equipo hardware escritorio',
    nueva: 'nuev* cambi* pas* mud* traslad* transfer* migr* mov* reemplac* estren* traspas* mig* casa trabajo',
    formatear: 'format* reinstal* disco',
    robo: 'rob* choreo* chorea* murio quemo vendi* vend* rota roto rompio ahog* perdida muri* cafe quemad* tecnico afan* asalt*',
    desactivar: 'desactiv* desvincul* liber* desloguea* sacar resete* libera*',
    activar: 'activ* registrar* registrad* ingresar ingreso cargar pegar pego introduc* habilit* desbloque* valid* invalid* canje* autentic* meto pongo poner introducir alta reconoce verificacion confirmar escribo valida toma registrarme registrarse',
    clave: 'clave* licencia* codigo* serial* key keys contrasen* password* llave* mxt1 serie codig* activacion activaciones',
    perder: 'perd* pierd* olvid* encontr* encuentr* extravi* desaparec* borre traspapel*',
    correo: 'mail* email* correo* casilla* bandeja spam gmail hotmail promocion* no-deseado direccion comprobante mensaje imeil mailes',
    llegar: 'lleg* recib* envi* mand* reenvi* esper* silencio caer',
    subir: 'sub* cargan nube cloud servidor* web afuera remot* sistemas publican viajan',
    privacidad: 'privac* privad* confidencial* intim* dato* espi* ven ver leen mira* roban acced* acces* tercer* sensib* filtr* entren* robar roban husme* recopil* secreto* expuest* expon* telemetr* clinic* expedient* paciente* inedit* cuele cotille* vigil* rastre* control* terceros informacion politica info confiden* chusme* fisgon* curios*',
    guardar: 'guard* almacen* qued* conserva* van terminan termina',
    archivo: 'archiv* foto* imagen* video* cancion* document* pdf* audio* tema temas musica fichero* trabajo* laburo* proyecto* cosas grabacion* material* contenido* mp3 mp4 wav planilla* excel word instrument*',
    original: 'original* modific* sobrescrib* sobreescrib* pis* reemplaz* arruin* estrope* dan* copia* backup* carpeta* romp* toca tocan alter* elimin* borr* destru* inicial previa anterior deshac* salida exportad* genera ubicacion nombre procesado perdere calidad intact* respet* sigue exportados viejo',
    internet: 'internet wifi wi-fi conexion* conect* offline desconect* red linea online senal router banda offlain ofline guifi local autonom* remot*',
    viaje: 'viaj* avion campo ruta montan*',
    actualizar: 'actualiz* update* updat* upgradear parche* patch refresc* desactualiz* changelog mejora mejoras correccion* renovar* release* reciente ultima ultimo ultimas novedad* ',
    desinstalar: 'desinstal* desintal* remover remuev* uninstall desinstalador* rajar rajarl* volar volarl* cargarme tirar tirarl* papelera basura chau adios limpiar limpio despedir* librar* deshacerme quitar quito quitarlo quitarla sacarlo sacarla deshac* borrarlo borrarla eliminarlo eliminarla rastro* residuo*',
    cuotas: 'cuotas cuota financ* plazo plazos msi interes intereses diferid* parcialidad* fraccion* aplaz* ahora12 cuotita* mensualidad* diferir difer* dividir dividid* divid* repart* partir* partid* parte partes tramo* prestamo* credito credit* 3msi klarna afterpay cuotear cuotit* entrega* enganche fiado fiar letras entero total saque dilat*',
    moneda: 'peso pesos conversion convierten pesitos eurillo* pavos lanita feria varo* iva banco* cambiario tipo cotiz* resumen percep* pais monto local internacional* estadounidense* gringos verdes importe factura sat afip arca hacienda conver* dolar dolares dolarizad* euro euros eur usd mxn ars clp cop soles moneda* divisa* convertid* cambio cotizacion blue oficial mep impuesto* iva percepcion* recargo* extranjer* debit*',
    tamano: 'tamano* pesa pesan pesar peso pesado pesados pesada pesadas gb gigas gigabyte* giga mb megas megabyte* tera teras tb enorme* grande* grandote* gigante* pesadito pesadote* larguisim* pesadisim* grandisim* peliculon* largometraje* pelicula* resolucion* fps minuto minutos hora horas uhd fullhd hd tocho* mastodonte* kilos megabit* largo largos larga largas duracion maximo maxima limite tope aguant* 4k 8k',
    placa: 'placa* gpu* nvidia grafica* rtx gtx amd radeon geforce integrada procesador* cpu ram memoria cuda iris acelerad* giga vram procesadores recalent* hardware intel plaqueta dedicada',
    potencia: 'potent* potencia lent* tard* rapid* veloc* demor* viej* antigu* gam* mejor pesad* modest* volar tortuga prehistoric* rendimiento eternidad velocidad',
    ia: 'ia ai inteligencia stem* midi modelo* inteligentes separacion instrumentos voces transcripcion transcrib* modelos voz',
    celular: 'celu* movil* telefon* android iphone* ipad* tablet* ios smartphone* samsung whatsapp cel apk aifon xiaomi huawei motorola bolsillo galeria moviles aipad tel',
    uso: 'usa usar usarlo usarla uso usan utiliz* util* maneja* manej* tutorial* empez* empiez* comenz* explic* instrucc* aprend* pasos hago hace manual guia tutoria* procedimiento mecanica metodo ensen* selecciono ocupa funciona proceso soltar suelto empleo bicho meter',
    gesto: 'shift rueda arrastr* tecla* atajo* solt* menu circulito boton aprieto aprieta clic opciones ruedita',
    quees: 'shix herramient* funciones app aplicacion* programa* software descripcion resum* consiste finalidad utilidad* producto servicio propuesta aporta ofrec* presentate catalogo principales problema utilidad shi',
    convertir: 'convert* conviert* comprim* edit* recort* rotar achic* formato* cort* conversor editor procesar editar convierto achicar',
    subirPlan: 'up upgrade* mejorar ascend* actualizarme escal* completa ampliar salt* evolucion* ascender superior mayor agreg* corto sumar agrand*',
    ajeno: 'receta* cocin* torta* pollo* horno manteca harina comida restaurant* pizza asado clima llueve lluvia pronostico partido futbol gol river boca mundial liga medic* turno* vacun* dolor duele garganta tobillo fiebre hospital hotel* pasaje* pasaporte ' +
      'visa tramite* dni registro patente conducir auto autos moto nafta colectivo subte alquiler* depto departamento cama colchon ropa remera zapat* vestido mascota* perro* gato* gatito* planta* jardin escuela tarea examen ' +
      'historia capital presidente eleccion* ganancias banco homebanking sueldo jubilacion lavarropas heladera canilla pared* pintura instagram facebook telegram tiktok disney tinder office uber gimnasio dieta novela pelicula* actor ' +
      'guitarra* acordes horoscopo loteria quiniela feriado* cumpleanos suegra vuelo* bariloche madrid mancha* pinchad* voley padel tenis bebe netflix spotify gmail idioma pendrive cable luz comer presion fotosintesis tabla revolucion mayo colegio universidad gas cerveza vino carne arroz sopa ensalada partidos camiseta zapatilla* sillon mesa valija crucero playa montania dentista psicologo embarazo tos gripe mate monotributo afip arca madre padre mayonesa serie finde novia* zoom',
    fuera: 'descuento transcri* exporta* duena dueno desarrolla atajo',
    atencion: 'soport* ayud* contact* escrib* atenc* hablar'
  };

  // expresiones de varias palabras que juntas dicen otra cosa
  var FRASES = [
    [/^como (la|lo) (saco|quito|borro|elimino|vuelo)$/g, 'sacarApp'],
    [/\b(de a (poquito|poco|puchos)|pag\w+ en (3|6|9|12|18|24)|en (3|6|9|12) (o|u) (3|6|9|12))\b/g, 'enCuotas'],
    [/\b(lana|plata|guita) (mexicana|argentina|de aca|chilena|colombiana|uruguaya)\b/g, 'enPesos'],
    [/\b\d+ ?(hs|hrs|h)\b/g, 'videoGrande'],
    [/\bahora (12|doce|3|6|18)\b/g, 'enCuotas'],
    [/\b(dolar\w* o pesos|pesos o dolar\w*|dolar (oficial|blue|mep)? ?o (el )?(tarjeta|blue|oficial|mep))\b/g, 'enPesos'],
    [/\bpeso (maximo|permitido|limite)\b|\b(maximo|limite) (de )?(peso|tamano|duracion)\b/g, 'videoGrande'],
    [/\b(actualiz\w+|borr\w+|elimin\w+) (\w+ ){0,3}(android|ios|iphone|celular|celu|movil|telefono)\b|\b(actualiz\w+|desinstal\w+|instal\w+|borr\w+|elimin\w+) (\w+ ){0,3}(reloj|gps|dni|pasaporte|cv|curriculum|drivers?|whatsapp|chrome|office|word|excel|photoshop|netflix|juego|juegos|antivirus|mcafee|avast|norton|router|tele|tv|smart|consola|play|domicilio|datos|direccion|firmware|bios|ansiedad)\b/g, 'otraCosa'],
    [/\b(heladera|nevera|refri\w*|lavadora|lavarropas|auto|coche|carro|moto|casa|depto|colchon|sillon|tele|celular|iphone|viaje|pasaje|vuelo|bici\w*|aire|cocina|muebles?|gym|gimnasio|club|colegio|prestamo|banco) (\w+ ){0,3}(cuotas|plazos|meses|pesos|euros|dolares)\b/g, 'otraCosa'],
    [/\blimite (de |del |en )?(\w+ )?(velocidad|tarjeta|alcohol|equipaje|edad|credito|transferencia)\b|\b(precio|valor|cotizacion) (de |del )?(la |el |los )?(nafta|gasolina|gasoil|bitcoin|uma|uva|oro|soja|entrada\w*|asado|leche|pan|luz|gas|pasaje|dolar|euro)\b|\b(dolar|euro) (hoy|blue|oficial|mep|cripto|ayer)\b/g, 'otraCosa'],
    [/\b(pag\w+|cobr\w+|abon\w+|liquid\w+) (\w+ ){0,4}(en |a )(varias|varios|tres|dos|seis|doce|\d+|partes|meses)\b|\b(tod[oa] (junt[oa]|de una( vez)?|entero)|de contado|al contado|un solo saque|de a poco|poco a poco|cada quincena)\b/g, 'enCuotas'],
    [/\b(cuanto|que|cual) (\w+ ){0,3}(en la tarjeta|el banco|de (mi|la) (tarjeta|cuenta)|la tarjeta)\b|\btipo de cambio\b/g, 'enPesos'],
    [/\b(video|videos|mp4|mov|mkv|avi|archivo|archivos|pelicula|grabacion|clip) (\w+ ){0,4}(\d+ ?(gb|gigas?|mb|megas?|tb|teras?|horas?|minutos|min)|pesad\w+|enorme\w*|gigante\w*|larg\w+|4k|8k)\b|\b(de )?\d+ (gb|gigas?|teras?|tb|horas?|minutos)\b|\bque tan (grande|largo|pesado)\b/g, 'videoGrande'],
    [/\b(subir|cambi\w+|cambios|novedades|mejoras) (de |en )?(la |esta )?version\b|\b(que|algo) (hay )?(de )?nuevo\b|\b(tengo|uso|es) (la |una )?version \w+ ?(vieja|\d+)?\b/g, 'versionNueva'],
    [/\b(ya )?no (lo|la) (quiero|uso|necesito|ocupo)( mas| tener| usar)*\b/g, 'sacarApp'],
    [/\b((en|a|de) (\w+ ){0,2}(cuotas|plazos|pagos|partes|mensualidades|parcialidades)|en (\d+|dos|tres|cuatro|seis|doce) (veces|pagos|meses)|meses sin intereses|sin interes(es)?|(todo )?(junto|de una|de golpe|de un saque))\b/g, 'enCuotas'],
    [/\b(en|a) (pesos|euros|dolares|moneda|mi moneda|soles|mxn|ars|usd|eur)\b|\bpesos (argentinos|mexicanos|chilenos|uruguayos|colombianos)\b/g, 'enPesos'],
    [/\b((sac\w+|quit\w+|borr\w+|elimin\w+|remov\w+|desinstal\w+) (\w+ ){0,3}(shix|programa|app|aplicacion|software)|(shix|programa|app|aplicacion) (\w+ ){0,3}(sac\w+|quit\w+|borr\w+|elimin\w+|desinstal\w+)|(sac|quit|borr|elimin)(ar|o|a|arl[oa]|ol[oa]) (\w+ ){0,2}(del?|de) (la |mi |el )?(compu\w*|pc|mac|ordenador|disco|laptop|notebook|equipo))\b/g, 'sacarApp'],
    [/\b((ultima|nueva|proxima) version|version (nueva|mas nueva|reciente|vieja)|al dia|(baj|descarg|instal|reinstal)\w+ (\w+ )?(de nuevo|otra vez|de vuelta)|nuevas versiones|versiones nuevas)\b/g, 'versionNueva'],
    [/\b(que (cosas )?(puedo|se puede|permite) hacer|de que va|de que se trata|para que es|que (rayos|carajo|corno) es|ni idea que|info general|navaja suiza|que ofrecen|que venden|que trae|en que (me )?(ayuda|consiste))\b/g, 'definicion'],
    [/\b(que es|que hace|que seria|de que (se )?trata|para que (me )?(sirve|es)|que onda|que viene a ser)\b/g, 'definicion'],
    [/\b(como (se )?(usa|utiliza|hago|funciona|anda|empiezo|arranco|es)|como lo uso|como la uso)\b/g, 'uso'],
    [/\b(no (me )?(hace|hizo|era|es|resulto) lo que \w+|no (es|era) para mi|no la quiero( mas)?|me arrepenti)\b/g, 'arrepentir'],
    [/\b((por|de) donde (se )?(arranc\w+|empie\w+|empez\w+|comien\w+)|no (la |lo )?entiendo (como|nada)|no se (como )?(usar\w*|manejar\w*)|como (se )?hace)\b/g, 'uso'],
    [/\bno (me )?(sirv\w+|gust\w+|convenc\w+|conform\w+)\b/g, 'arrepentir'],
    [/\bsin (pagar|poner (un peso|plata)|gastar|tarjeta|costo)\b/g, 'gratis'],
    [/\b(una (sola |unica )?vez|pago unico|de por vida|para siempre|todos los (meses|anios|anos)|cada (mes|anio|ano|tanto)|por (mes|anio|ano)|al mes|al anio|al ano|mes a mes)\b/g, 'repetido'],
    [/\b((sin|no tengo|no hay|nada de) (internet|conexion|wifi|wi fi|linea|red|senal|datos|web|banda|acceso)|router apagado|trabaja en local|se (me )?corta (la |el )?(red|internet|wifi|conexion)|modo avion)\b/g, 'sinInternet'],
    [/\b(app store|play store)\b/g, 'tienda'],
    [/\b(dar(me|se|la|lo)? de baja|doy de baja|dejar de pagar)\b/g, 'cancelar'],
    [/\b(no (me )?(llego|llega|aparecio|aparece|vino|mandaron|enviaron|recibi)|nunca (me )?(llego|recibi|mandaron))\b/g, 'noLlega'],
    [/\b(otra|nueva|segunda|distinta) (compu\w*|pc|maquina|notebook|laptop|mac)\b/g, 'otraCompu'],
    [/\b((compu\w*|pc|maquina|notebook|laptop|mac) (nueva|vieja|anterior)|cambi\w+ (de |la |mi )*(compu\w*|pc|maquina|notebook|laptop|mac))\b/g, 'cambioCompu'],
    [/\b(pas\w+|cambi\w+|sub\w+|salt\w+) (\w+ ){0,3}(pro|premium|estudio|plan|version|nivel|categoria)\b/g, 'subirPlan'],
    [/\b(sin perder (lo |la )?\w+)\b/g, 'subirPlan'],
    [/\b(no se donde (meter|poner|cargar|soltar|arrastrar)|modo de (uso|empleo)|para que (me )?serviria)\b/g, 'uso'],
    [/\b(ni noticias|silencio|sigo esperando|no veo nada)\b/g, 'noLlega'],
    [/\b(donde (queda|quedan|va|van|fue|termina|aparece|guarda) (a parar )?(lo|el|la|los|las|mi|mis))\b/g, 'dondeQueda'],
    [/\b(despues de|ya|y) (pagar|pague) (\w+ ){0,4}(no (corre|anda|funciona|sirve)|pierdo)\b|\bno (me )?(corre|anda|funciona|sirve) (\w+ ){0,3}(pague|pagado|pierdo)\b/g, 'arrepentir'],
    [/\b(tir\w+|perd\w+|pierdo) (la |lo |mi )?(plata|guita|dinero|pagado)\b/g, 'arrepentir'],
    [/\b((ya )?(esta )?(usada|usado|en uso) en otr[oa]|(dar de baja|desvincular|sacar|quitar|liberar) (un |el |una |la )?(dispositivo|equipo|compu\w*|pc|maquina))\b/g, 'cambioCompu'],
    [/\b(cual|cuales) (me |es )?(conviene|necesito|elijo|recomiendan|compro|trae|viene|incluye)|en cual|que (trae|incluye) cada|vale la pena\b/g, 'diferencia'],
    [/\b(tarjeta|placa) (de |grafica|video)+/g, 'placa'],
    [/\b((dejo|deje|dejar) de pagar|(sigue|siguen|seguir|vuelv\w+|volver|van) (a )?(pagar|cobr\w+|descont\w+|debit\w+)|me (van a )?(sigu\w+|segu\w+|debit\w+|descuent\w+)( \w+){0,2}|(solo|unico|un) pago|pago (solo|unico)|(solo|unico) desembolso)\b/g, 'repetido'],
    [/\b(sin (cargo|precio|desembolso|abonar|comprar\w*|pagar\w*|guita|costo)|de arriba|no se paga|antes de (comprar\w*|pagar\w*))\b/g, 'gratis'],
    [/\b((pago|pagar|abonar|abonando|abono|poner) (solo )?(la |lo que |el )(diferencia|falta|resto|extra)|ya (compre|pague|tengo|soy) (\w+ ){0,4}(quiero|necesito|paso|pagar)|de (pro|premium|gratis) a (premium|estudio|pro)|(quede|queda|quedo) (corto|chico|chica)|tengo (el |la )?(pro|premium) y)\b/g, 'subirPlan'],
    [/\b(pague|compre|abone|premium|aboné) (y|pero) (\w+ ){0,3}(gratis|gratuit\w|free|modo \w+)\b/g, 'sigueGratis'],
    [/\b(donde|en que parte|como) (\w+ ){0,2}(pongo|meto|cargo|carga|escribo|ingreso|va|pega|pego|introduzco) (\w+ )?(clave|codigo|key|licencia|serial)\b/g, 'ponerClave'],
    [/\b(a la vez|al mismo tiempo|en simultaneo)\b/g, 'varias'],
    [/\b(espacio (en|de) disco|cuanto (pesa|ocupa|espacio))\b/g, 'fuera'],
    [/\bse (abre|cierra|cuelga|tilda|traba)\b/g, 'falla']
  ];

  // cuánto le importa cada idea a cada pregunta (el nombre es su data-tema)
  var TEMAS = {
    'que-es': { definicion: 7, quees: 2.4, convertir: 2 },
    'uso': { uso: 4, gesto: 5, quees: 0.5, archivo: 0.4 },
    'sin-internet': { sinInternet: 8, internet: 4, viaje: 1.5, actualizar: 3.5, funciona: 0.4, ia: 0.8 },
    'privacidad': { subir: 4, privacidad: 4, archivo: 1.3, guardar: 2.4, miedo: 1.3, internet: 1.6, virus: 0.6 },
    'sistemas': { mac: 3, windows: 3, placa: 0.6, otroSistema: 6, sistema: 5, compu: 0.9, funciona: 1.2, potencia: 0.6 },
    'suscripcion': { repetido: 5, comprar: 1.8, cancelar: 3, precio: 1.8, dinero: 0.6 },
    'gratis': { gratis: 5, probar: 4, limite: 1.5, precio: 1, comprar: 0.4, archivo: 0.3 },
    'planes': { plan: 2.6, diferencia: 3.5, limite: 2.5, empresa: 4, cuantas: 1.2, varias: 0.8, compu: 1.4, precio: 2, atencion: 2, quees: 0.5 },
    'seguro': { miedo: 4, virus: 4.5, privacidad: 1 },
    'aviso-windows': { windows: 2.2, aviso: 5, miedo: 3.4, virus: 4.5, instalar: 2.6, abrir: 2.2, certificado: 5, bloquea: 3, permiso: 1, falla: 1 },
    'aviso-mac': { mac: 2.2, aviso: 3.6, miedo: 2.8, virus: 3, instalar: 2.6, abrir: 2.2, certificado: 3, bloquea: 3, permiso: 4.5, tienda: 4, falla: 1 },
    'placa': { placa: 6, potencia: 4, ia: 1.5, sistema: 0.8, compu: 0.4 },
    'originales': { dondeQueda: 4, original: 4.5, archivo: 1.3, guardar: 2.2, perder: 0.6 },
    'devolucion': { devolver: 6.5, arrepentir: 5.5, cancelar: 4.5, dinero: 2.2, recuperar: 1.5, comprar: 0.8 },
    'activar': { sigueGratis: 9, ponerClave: 7, activar: 5, clave: 3, comprar: 0.5 },
    'mail-clave': { correo: 4, clave: 2.8, llegar: 2.5, noLlega: 4, perder: 2, recuperar: 1, comprar: 0.6 },
    'windows-mac': { mac: 1.6, windows: 1.6, varias: 1, clave: 1.2, cuantas: 0.8 },
    'cambio-compu': { cambioCompu: 7, otraCompu: 4, formatear: 6, robo: 3, desactivar: 5, nueva: 1.2, compu: 1.2, clave: 0.8 },
    'pasar-plan': { subirPlan: 8, plan: 1.8, nueva: 0.6 },
    'celular': { celular: 7, tienda: 1.5 },
    // estas tres están solo en la web de amigos
    'instalar': { instalar: 6 },
    'rueda': { gesto: 6 },
    'algo-no-anda': { falla: 6, atencion: 5 },
    'desinstalar': { desinstalar: 4, sacarApp: 7 },
    'cuotas': { cuotas: 5, enCuotas: 5, comprar: 0.8 },
    'pesos': { moneda: 4, enPesos: 6, precio: 1.8 },
    'tamano-video': { videoGrande: 6, tamano: 4, archivo: 1.2, limite: 1.5 },
    'actualizar': { actualizar: 6, versionNueva: 6 }
  };

  // ideas que juntas cambian el sentido
  var JUNTAS = [
    ['original archivo', { originales: 2 }],
    ['archivo limite cuantas', { planes: 3 }],
    ['archivo tamano', { 'tamano-video': 5 }],
    ['tamano limite', { 'tamano-video': 3 }],
    ['moneda precio', { pesos: 3 }],
    ['cuotas comprar', { cuotas: 3 }],
    ['devolver moneda', { devolucion: 5 }],
    ['actualizar internet', { 'sin-internet': 5 }],
    ['original archivo desinstalar', { originales: 4 }],
    ['no funciona', { 'aviso-mac': 2.5, 'aviso-windows': 2.5 }],
    ['mac instalar', { sistemas: 2 }],
    ['mac potencia', { sistemas: 3 }],
    ['windows potencia', { sistemas: 3 }],
    ['aviso compu', { 'aviso-windows': 3 }],
    ['bloquea archivo', { 'aviso-windows': 2 }],
    ['falla clave', { activar: 4 }],
    ['no clave activar', { activar: 2 }],
    ['ia instalar', { 'sin-internet': 4 }],
    ['internet clave', { 'sin-internet': 4 }],
    ['definicion plan', { planes: 7 }],
    ['mac windows clave', { 'windows-mac': 7 }],
    ['mac windows varias', { 'windows-mac': 5 }],
    ['mac windows comprar', { 'windows-mac': 5 }],
    ['actualizar plan', { 'pasar-plan': 9 }],
    ['precio clave subirPlan', { 'pasar-plan': 4 }],
    ['plan subirPlan nueva', { 'pasar-plan': 2 }],
    ['desactivar instalar', { 'cambio-compu': 3 }],
    ['varias instalar', { 'cambio-compu': 2, planes: 2 }],
    ['actualizar compu', { 'cambio-compu': 3 }],
    ['archivo quees', { 'que-es': 2 }],
    ['definicion virus', { 'que-es': 3 }],
    ['gratis instalar', { gratis: 3 }],
    ['precio instalar', { gratis: 4, suscripcion: 1 }],
    ['comprar convertir', { gratis: 4 }],
    ['falla comprar', { devolucion: 3 }],
    ['correo nueva', { 'mail-clave': 2 }],
    ['no comprar llegar', { 'mail-clave': 3 }],
    ['no abrir', { 'aviso-mac': 3, 'aviso-windows': 3 }],
    ['no instalar', { 'aviso-mac': 3, 'aviso-windows': 3 }],
    ['miedo instalar', { 'aviso-mac': 3, 'aviso-windows': 3 }],
    ['falla abrir', { 'aviso-mac': 2, 'aviso-windows': 2 }],
    ['bloquea abrir', { 'aviso-mac': 2, 'aviso-windows': 2 }],
    ['no clave', { 'mail-clave': 1, activar: 1 }],
    ['clave funciona', { activar: 4 }],
    ['cuantas compu', { planes: 6 }],
    ['varias compu', { planes: 3.5 }],
    ['clave varias', { planes: 4 }],
    ['clave compu', { planes: 1.5, 'cambio-compu': 1.5 }],
    ['robo varias', { 'cambio-compu': 4 }],
    ['definicion convertir', { 'que-es': 2 }],
    ['compu nueva varias', { planes: 2 }],
    ['clave robo', { 'cambio-compu': 3 }],
    ['compu robo', { 'cambio-compu': 4 }],
    ['compu nueva', { 'cambio-compu': 4 }],
    ['clave perder', { 'mail-clave': 4, activar: 2 }],
    ['clave recuperar', { 'mail-clave': 4, activar: 1 }],
    ['clave llegar', { 'mail-clave': 3 }],
    ['clave correo', { 'mail-clave': 2 }],
    ['comprar noLlega', { 'mail-clave': 3 }],
    ['dinero recuperar', { devolucion: 5 }],
    ['comprar arrepentir', { devolucion: 2 }],
    ['comprar repetido', { suscripcion: 3 }],
    ['archivo guardar', { privacidad: 5, originales: 1 }],
    ['archivo miedo', { privacidad: 3 }],
    ['archivo subir', { privacidad: 3 }],
    ['archivo privacidad', { privacidad: 3 }],
    ['archivo perder', { originales: 4 }],
    ['archivo limite', { planes: 2, gratis: 2 }],
    ['cuantas archivo', { planes: 3.5, gratis: 3 }],
    ['archivo original', { originales: 2 }],
    ['plan cuantas', { planes: 2 }],
    ['compu potencia', { placa: 1.5 }],
    ['comprar probar', { gratis: 2 }],
    ['plan diferencia', { planes: 2 }],
    ['comprar diferencia', { 'pasar-plan': 4 }],
    ['subirPlan comprar', { 'pasar-plan': 2 }],
    ['subirPlan clave', { 'pasar-plan': 3 }],
    ['viaje funciona', { 'sin-internet': 2 }],
    ['subirPlan plan', { 'pasar-plan': 2 }]
  ];

  // palabras que no dicen de qué se trata
  var VACIAS = ('a al algo algun alguna alguien ahi ahora aca alla aun aunque bien bueno buenas buen buenos cada casi che como con cosa cosas creo cual cuales cuando ' +
    'da dan dar de del desde despues dice dicen decir donde el ella ellos en entonces era es esa ese eso esta estan estaba estar este esto estoy etc fue fui ' +
    'gracias ha haber habia hacen hacer hacerlo haces haciendo han hasta hay he hola hoy igual ir la las le les lo los me mi mia mio mis mismo mucho muchos muy nada ' +
    'necesito nos o obvio onda para parece pero poder podes podria podriamos por porque posible pregunto puede pueden puedo pues que quien quiero queria quiere quisiera ' +
    're saber se sea ser seria si sido sobre solo son soy su sus tal tambien tan tanto te tendria tenes tengo tenia ti tiene tienen todo toda todos todas tu tus u un una uno unos unas ' +
    'usted ustedes va vez veces voy vos y ya yo tras entre sino pasa paso ayer hice hizo tuve sirva debo deberia tener ustds q xq pq x d k ok dale mira ta nose aora asi solo sola algo rayos carajo onda cierto obligatorio verdad obligado gustaria debe deben normal extra nuestro llevo queda quedar modo manera criollo contame finalidad donde esta escribo').split(' ');
  var NO = 'no nunca tampoco ni sin'.split(' ');

  function llano(s) {
    return s.toLowerCase().normalize('NFD').replace(/n\u0303/g, 'ni').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // abreviaturas y faltas en las palabras de las expresiones de arriba
  // Palabras de todos los días: están bien escritas, así que no hay que "corregirlas" a otra ("pato" no es "pago")
  var COMUNES = ('tiempo persona personas mundo pais ciudad calle barrio amor vida muerte noche tarde manana dia dias hora horas minuto minutos semana mes ano anio enero febrero marzo abril mayo junio julio ' +
    'agosto septiembre octubre noviembre diciembre lunes martes miercoles jueves viernes sabado domingo grande grandes chico chica chicos pequeno pequena largo larga corto alto alta bajo baja ' +
    'rojo azul verde negro blanco amarillo color colores lindo linda feo malo mala bueno buena peor mejor primero segundo tercero ultimo ultima proximo proxima medio media mitad doble entero ' +
    'junto juntos padre madre hijo hija hermano hermana abuelo abuela tio tia primo prima novio novia esposo esposa marido mujer hombre nino nina nene nena gente amigo amiga vecino vecina jefe ' +
    'jefa cliente clientes comer como comida cena cenar almuerzo desayuno leche pan queso huevo huevos papa papas tomate cebolla ajo sal azucar agua cafe te mate cerveza vino fruta manzana banana ' +
    'naranja limon carne pescado arroz fideos sopa ensalada postre helado chocolate galletitas masa salsa aceite pasta pastas tarta tartas budin empanada empanadas casa cocina bano pieza cuarto ' +
    'comedor puerta ventana techo piso pared mesa silla sillon cama colchon almohada sabana toalla jabon ropa camisa pantalon pollera zapato zapatos medias campera buzo abrigo auto autos moto ' +
    'bici bicicleta colectivo tren subte avion barco camion rueda ruedas freno motor nafta ruta viaje viajes vacaciones playa mar rio lago montana sol lluvia viento nieve frio calor clima perro ' +
    'perros gato gatos pajaro pez caballo vaca pato pollo planta plantas arbol flor flores pasto jardin cabeza cara ojo ojos nariz boca diente dientes muela oreja cuello espalda brazo mano manos ' +
    'dedo dedos pierna rodilla pie pies panza sangre hueso piel pelo doctor doctora medico remedio pastilla escuela clase clases maestra profesor alumno tarea examen libro libros cuaderno lapiz ' +
    'lapicera hoja papel historia matematica ingles frances musica arte deporte deportes futbol pelota cancha equipo gol tenis basquet correr nadar bailar cantar jugar juego juegos trabajo ' +
    'trabajar oficina empleo sueldo banco cuenta tarjeta credito prestamo deuda factura boleta luz gas telefono alquiler dueno contrato abogado juez policia hacer hago hizo decir digo dijo ver ' +
    'veo vio dar doy dio saber se sabe querer quiero llegar llego pasar paso deber debo poner pongo parecer quedar creer hablar llevar dejar seguir encontrar llamar venir pensar salir volver ' +
    'tomar conocer vivir sentir tratar mirar contar empezar esperar buscar existir entrar escribir perder producir ocurrir entender pedir recibir recordar terminar permitir aparecer conseguir ' +
    'comenzar servir sacar necesitar mantener resultar leer caer cambiar presentar crear abrir considerar oir acabar convertir ganar formar traer partir morir aceptar realizar suponer comprender ' +
    'lograr explicar preguntar tocar reconocer estudiar alcanzar nacer dirigir utilizar pagar ayudar gustar escuchar cumplir ofrecer descubrir levantar intentar usar dormir cocinar limpiar lavar ' +
    'planchar coser pintar manejar viajar regalar vender comprar pelicula peliculas serie series actor cancion banda guitarra piano bateria radio tele television diario revista noticia noticias ' +
    'politica presidente gobierno ley voto partido iglesia dios navidad fiesta cumpleanos regalo torta foto fotos video videos pasa pasos peso pesos misa mapa capa copa pila pala pata bata gata ' +
    'rata nota bota rota moda soda boda coda duda seda sede cede sale salen sala bala cala gala tala palo polo halo galo lado dado nado hada nada cada rama lama fama gama dama mama tapa mata lata ' +
    'dato rato trato plato plaza placa pasado pesado posado cansado casado casada pagado').split(' ');
  // palabras que usan las expresiones de arriba
  var DE_FRASES = ('que como para sirve sirven funciona funcionan anda usa uso utiliza hago hace empiezo arranco gusto gusta convence conforma internet conexion wifi linea red datos modo avion pagar gastar tarjeta costo vez unico pago siempre ' +
    'todos meses anios anos cada tanto baja dejar llego llega aparecio aparece vino mandaron enviaron recibi nunca otra nueva segunda computadora compu maquina notebook laptop vieja anterior cambie cambio pasar subir pro premium estudio plan version ' +
    'placa grafica video abre cierra cuelga tilda traba donde pongo meto cargo escribo ingreso queda quedan termina guarda despues perder tirar plata guita dispositivo equipo cual conviene necesito trae viene incluye vale pena espacio disco pesa ocupa cuotas ' +
    'antes comprar cobrar cobrando descontando debitando falta resto diferencia corto chico gratis empezar entiendo usarlo usarla nivel categoria').split(' ');
  var CORTAS = { grax: 'gracias', porfa: 'favor', pls: 'favor', plis: 'favor', kmo: 'como', cm: 'como', komo: 'como', dnd: 'donde', xa: 'para', pra: 'para', toy: 'estoy', stoy: 'estoy', ta: 'esta', kero: 'quiero', qiero: 'quiero', qro: 'quiero', nesecito: 'necesito', bn: 'bien', msj: 'mensaje', tb: 'tambien', tbn: 'tambien', tmbn: 'tambien', aora: 'ahora', haora: 'ahora', aser: 'hacer', ase: 'hace', ago: 'hago', ves: 'vez', kual: 'cual', cel: 'celu', tel: 'telefono', nb: 'notebook', win2: 'windows', desp: 'despues', dsp: 'despues', dsps: 'despues', dps: 'despues', c: 'con', s: 'es', m: 'me', t: 'te', n: 'no', l: 'el', pc: 'pc',  qeu: 'que', shfit: 'shift', q: 'que', k: 'que', ke: 'que', xq: 'porque', pq: 'porque', d: 'de', x: 'por', pa: 'para', kiero: 'quiero', tmb: 'tambien', aki: 'aqui' };
  // cómo suena: iguala las faltas más comunes (b/v, s/c/z, h, ll/y, qu/k)
  function suena(p) {
    return p.replace(/ch/g, '1').replace(/h/g, '').replace(/v/g, 'b').replace(/z/g, 's').replace(/c(?=[ei])/g, 's').replace(/qu(?=[ei])/g, 'k')
      .replace(/[cq]/g, 'k').replace(/ll/g, 'y').replace(/g(?=[ei])/g, 'j').replace(/x/g, 's').replace(/n(?=[bp])/g, 'm').replace(/([a-z])\1+/g, '$1');
  }
  // cambios necesarios para ir de una palabra a otra (cuenta como uno dar vuelta dos letras)
  function distancia(a, b) {
    var ant2, ant = [], fila, i, j;
    for (j = 0; j <= b.length; j++) ant[j] = j;
    for (i = 1; i <= a.length; i++) {
      fila = [i];
      for (j = 1; j <= b.length; j++) {
        fila[j] = Math.min(ant[j] + 1, fila[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) fila[j] = Math.min(fila[j], ant2[j - 2] + 1);
      }
      ant2 = ant; ant = fila;
    }
    return ant[b.length];
  }

  // ---------- corrector ----------
  // qué letras están pegadas en el teclado ("cpmo" → "como")
  var VECINAS = {};
  ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(function (fila, f, filas) {
    fila.split('').forEach(function (c, i) {
      VECINAS[c] = [fila[i - 1], fila[i + 1], (filas[f - 1] || '')[i], (filas[f - 1] || '')[i + 1], (filas[f + 1] || '')[i], (filas[f + 1] || '')[i - 1]].filter(Boolean).join('');
    });
  });
  var SUENAN = { b: 'v', v: 'b', s: 'cz', c: 'szkq', z: 'sc', k: 'cq', q: 'ck', i: 'y', y: 'il', l: 'y', g: 'j', j: 'g', x: 'sc', m: 'n', n: 'm', w: 'gb' };
  // cuánto cuesta ir de lo escrito a la palabra: poco si es un error común, más si es una letra cualquiera
  function costo(a, b, tope) {
    var ant2, ant = [], fila, i, j, c, menor;
    for (j = 0; j <= b.length; j++) ant[j] = j * 0.9;
    for (i = 1; i <= a.length; i++) {
      fila = [i * 0.9]; menor = fila[0];
      for (j = 1; j <= b.length; j++) {
        var x = a[i - 1], y = b[j - 1];
        c = x === y ? 0 : (SUENAN[x] || '').indexOf(y) >= 0 ? 0.4 : (VECINAS[x] || '').indexOf(y) >= 0 ? 0.6 : 1;
        fila[j] = Math.min(ant[j - 1] + c,
          ant[j] + (x === a[i - 2] || x === 'h' ? 0.35 : 0.8),       // letra de más
          fila[j - 1] + (y === b[j - 2] || y === 'h' ? 0.35 : 0.8)); // letra que falta
        if (i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y) fila[j] = Math.min(fila[j], ant2[j - 2] + 0.6);
        if (fila[j] < menor) menor = fila[j];
      }
      if (menor > tope) return 9;
      ant2 = ant; ant = fila;
    }
    return ant[b.length];
  }
  var DATOS = typeof module !== 'undefined' && module.exports ? require('./buscador-palabras.js') : raiz.SHIX_PALABRAS;
  var CONOCIDAS = {}, LISTA = [];
  function conocer(p, orden) { if (p && !(p in CONOCIDAS)) { CONOCIDAS[p] = orden; if (p.length > 2) LISTA.push(p); } }
  DE_FRASES.concat(VACIAS, NO).forEach(function (p) { conocer(p, 0); });
  Object.keys(IDEAS).forEach(function (i) { if (i !== 'ajeno') IDEAS[i].split(' ').forEach(function (p) { conocer(llano(p).replace(/ /g, ''), p.slice(-1) !== '*' ? 0.05 : p.length > 4 ? 0.1 : 1); }); });
  COMUNES.concat(IDEAS.ajeno.split(' ').filter(function (p) { return p.slice(-1) !== '*'; })).forEach(function (p) { conocer(p, 0.25); });
  (DATOS.palabras || '').split(' ').forEach(function (p) { conocer(p, 0.15); }); // las que más se repiten en las frases de ejemplo
  var CHICAS = ' no me se te lo la le el un de en es mi si y a o al con por que sin del los las su tu ya una uno hay mas muy pro mac app shix pc gb ver son fue vez mes dos tres seis va vas voy soy ser era esa ese eso las nos les das dan ha he ';
  function esRaiz(p) { return ENTRADAS.some(function (e) { return e.raiz && e.p.length > 3 && p.length <= e.p.length + (e.p.length > 6 ? 6 : 4) && p.indexOf(e.p) === 0; }); }
  function conocida(p) { return p in CONOCIDAS || /^\d+$/.test(p) || esRaiz(p); }
  function topeDe(n) { return n <= 3 ? 0.81 : n === 4 ? 0.85 : n <= 7 ? 1.25 : 1.9; }
  var SUENA = {}; // cómo suena → cómo se escribe ("yego" → "llego")
  LISTA.forEach(function (w) { var k = suena(w); if (w.length > 3 && !SUENA[k]) SUENA[k] = w; });
  // la palabra conocida más parecida, o null
  function parecida(p) {
    if (p.length < 3) return null;
    var tope = topeDe(p.length), mejor = tope + 0.001, r = null;
    LISTA.forEach(function (w) {
      if (Math.abs(w.length - p.length) > 2) return;
      var c = costo(p, w, mejor) + CONOCIDAS[w] + (w[0] === p[0] ? 0 : 0.25);
      if (c < mejor) { mejor = c; r = w; }
    });
    // o el comienzo de una familia: "imstalarlo" → "instalarlo"
    if (p.length > 4) ENTRADAS.forEach(function (e) {
      var n = e.p.length; if (!e.raiz || n < 4) return;
      for (var k = -1; k <= 1; k++) {
        var cab = p.slice(0, n + k); if (cab.length < 4) continue;
        var c = costo(cab, e.p, mejor) + 0.12 + (e.p[0] === p[0] ? 0 : 0.25) + (n === 4 ? 0.3 : 0);
        if (c < mejor && c <= topeDe(n)) { mejor = c; r = e.p + p.slice(n + k); }
      }
    });
    return r;
  }
  // "nomeanda" → "no me anda", "cuantopuedepesarunvideo" → "cuanto puede pesar un video"
  // Prueba todos los cortes y se queda con el más barato: pocas palabras y casi todas conocidas.
  function separar(p) {
    if (p.length < 6) return null;
    var mejores = [{ c: 0, w: [], raro: 0 }];
    for (var i = 1; i <= p.length; i++) for (var j = Math.max(0, i - 15); j < i; j++) {
      var antes = mejores[j]; if (!antes) continue;
      var w = p.slice(j, i), sabe = w.length > 3 ? conocida(w) : CHICAS.indexOf(' ' + w + ' ') >= 0 || /^\d+$/.test(w);
      if (!sabe && (p.length < 13 || w.length < 3)) continue;
      var c = antes.c + (sabe ? (w.length > 3 ? 1 : w.length === 1 ? 1.6 : 1.2) : 2 + w.length * 0.8);
      if (!mejores[i] || c < mejores[i].c) mejores[i] = { c: c, w: antes.w.concat(sabe ? w : parecida(w) || w), raro: antes.raro + (sabe ? 0 : w.length) };
    }
    var r = mejores[p.length];
    return r && r.w.length > 1 && r.raro <= p.length * 0.35 && r.w.some(function (w) { return w.length > 3; }) ? r.w.join(' ') : null;
  }
  var YA = {}; // lo que ya se corrigió: al escribir se repite todo el tiempo
  function corregirPalabra(p) {
    if (p in YA) return YA[p];
    var q = CORTAS[p] || p.replace(/([a-z])\1{2,}/g, '$1');
    if (!conocida(q)) q = CORTAS[q] || (q.length > 3 && SUENA[suena(q)]) || separar(q) || parecida(q) || q;
    return (YA[p] = q);
  }
  // ¿es una sola palabra partida al medio?
  function junta(a, b) {
    var t = a + b; if (t.length < 6) return false;
    return t in CONOCIDAS || ENTRADAS.some(function (e) { return e.raiz && e.p.length > a.length + 1 && t.indexOf(e.p) === 0; });
  }
  function corregir(texto, sigue) {
    var ps = texto.split(' '), r = [];
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i], ult = sigue && i === ps.length - 1;
      // todavía la está escribiendo: si va bien encaminada, no se toca
      if (ult && p.length > 1 && !CORTAS[p] && !conocida(p) && (LISTA.some(function (w) { return w.indexOf(p) === 0; }) || ENTRADAS.some(function (e) { return e.p.indexOf(p) === 0; }))) { r.push(p); continue; }
      // "insta lar" → "instalar"
      if (i + 1 < ps.length && p.length > 1 && !(conocida(p) && conocida(ps[i + 1])) && !CORTAS[p] && junta(p, ps[i + 1])) { r.push(p + ps[++i]); continue; }
      r.push(corregirPalabra(p));
    }
    return r.join(' ');
  }

  // rara: cuánto resta una palabra que no se entiende · ninguna: desde qué chance se dice que no hay
  // respuesta · corte: qué tan cerca de la mejor tiene que estar una pregunta para mostrarse
  var K = { rara: 0.8, ninguna: 0.35, corte: 0.3 };
  // Lo aprendido de miles de frases (lo arma tools/aprender-buscador.js): cuánto acerca cada palabra a cada pregunta
  var APRENDIDO = (function (d) {
    var pesos = {};
    d.pesos.split(' ').forEach(function (r) {
      var k = r.lastIndexOf('='), w = {};
      r.slice(k + 1).replace(/([a-zA-Z])(-?\d+)/g, function (_, c, v) { var n = c.charCodeAt(0); w[n > 96 ? n - 97 : n - 39] = v / 10; });
      pesos[r.slice(0, k)] = w;
    });
    return { escala: d.escala, duda: d.duda, base: d.base, pesos: pesos };
  })(DATOS);
  var ENTRADAS = [];
  Object.keys(IDEAS).forEach(function (idea) {
    IDEAS[idea].split(' ').forEach(function (p) {
      if (!p) return;
      var raizDe = p.slice(-1) === '*', l = llano(p).replace(/ /g, '');
      ENTRADAS.push({ idea: idea, p: l, s: suena(l), raiz: raizDe });
    });
  });
  var ES_VACIA = {}, ES_NO = {};
  VACIAS.forEach(function (p) { ES_VACIA[p] = true; if (p.length > 3) ES_VACIA[suena(p)] = true; });
  NO.forEach(function (p) { ES_NO[p] = true; });

  // ideas de una palabra, con cuánta seguridad (1 = escrita bien)
  function ideasDe(p, ultima) {
    var s = suena(p), mejor = 0, r = {}, largo = 0;
    function anotar(e, v) {
      // entre dos que coinciden igual, gana la más específica ("reinstalar" antes que "re…")
      if (v < mejor - 0.001) return;
      if (v > mejor + 0.001 || e.p.length > largo) { if (v > mejor + 0.001 || e.p.length > largo + 1) r = {}; mejor = v; largo = e.p.length; }
      if (e.p.length >= largo - 1) r[e.idea] = v;
    }
    ENTRADAS.forEach(function (e) {
      if (p === e.p) anotar(e, 1);
      else if (e.raiz && p.indexOf(e.p) === 0) anotar(e, 0.98);
      else if (s === e.s && p.length > 2) anotar(e, 0.95);
      else if (e.raiz && e.s.length > 3 && s.indexOf(e.s) === 0) anotar(e, 0.93);
    });
    if (mejor) return r;
    if (ultima && p.length > 2) ['p', 's'].forEach(function (c) {
      if (!Object.keys(r).length) ENTRADAS.forEach(function (e) { if (e[c].indexOf(c === 'p' ? p : s) === 0) r[e.idea] = 0.85; });
    });
    if (Object.keys(r).length) return r;
    if (s.length < 5) return r;
    ENTRADAS.forEach(function (e) {
      var n = e.s.length;
      if (n < 5 || s[0] !== e.s[0]) return;
      var tope = n >= 10 ? 2 : 1, d = 9;
      if (e.raiz && (n > 5 || s.length <= n + 1)) for (var k = -1; k <= 1; k++) d = Math.min(d, distancia(s.slice(0, n + k), e.s));
      else if (Math.abs(n - s.length) <= tope) d = distancia(s, e.s);
      if (d <= tope) anotar(e, 0.85 - 0.15 * d);
    });
    return r;
  }
  function mismaFamilia(a, b) {
    if (a === b) return true;
    var n = Math.min(a.length, b.length), k = 0;
    while (k < n && a[k] === b[k]) k++;
    return k >= 4 && k >= Math.max(a.length, b.length) - 3;
  }

  // palabra sin terminación, por cómo suena: "devolvieron" y "devolverme" quedan casi iguales
  function tronco(p) { return suena(p).replace(/(se|me|te|lo|la|los|las|le|les|nos)$/, function (m) { return p.length > 7 ? '' : m; }).slice(0, 6).replace(/[aeios]+$/, function (m) { return p.length > 4 ? '' : m; }); }

  // preguntas: [{ tema, pregunta, respuesta }] → función que recibe lo escrito y devuelve
  // null (todavía no dice nada: se muestran todas) o los números de pregunta, la mejor primero
  function crear(preguntas) {
    var fichas = preguntas.map(function (q) {
      return { tema: TEMAS[q.tema] || {}, nombre: q.tema, p: llano(q.pregunta).split(' '), r: llano(q.respuesta).split(' ') };
    });
    // qué se entendió de lo escrito: ideas, puntos de cada pregunta y palabras
    function analizar(escrito) {
      var texto = corregir(llano(escrito), !/\s$/.test(escrito));
      if (!texto) return null;
      var ideas = {}, palabras = texto.split(' '), deFrase = {}, frases = 0;
      function sumar(i, v) { if (!(ideas[i] >= v)) ideas[i] = v; }
      FRASES.forEach(function (f) {
        (texto.match(f[0]) || []).forEach(function (m) { sumar(f[1], 1); frases = 1; m.split(' ').forEach(function (p) { deFrase[p] = true; }); });
      });
      var entendidas = frases, raras = 0, puntos = fichas.map(function () { return 0; });
      palabras.forEach(function (p, i) {
        // las palabras de una expresión ya se contaron, con su sentido
        if (deFrase[p]) return;
        if (ES_NO[p]) { ideas.no = 1; return; }
        if (ES_VACIA[p] || ES_VACIA[suena(p)] && p.length > 3) return;
        var ultima = i === palabras.length - 1 && !/\s$/.test(escrito), de = ideasDe(p, ultima), hay = false;
        for (var k in de) { sumar(k, de[k]); hay = true; }
        if (ultima && p.length < 3 && !hay) return;
        // la palabra tal cual, en la pregunta o en la respuesta
        var en = fichas.map(function (f) {
          var igual = function (o) { return mismaFamilia(p, o) || (ultima && p.length > 2 && o.indexOf(p) === 0); };
          return f.p.some(igual) ? 1.6 : f.r.some(igual) ? 0.8 : 0;
        });
        var cuantas = en.filter(Boolean).length;
        if (cuantas) { hay = true; var peso = Math.log(fichas.length / cuantas) / Math.log(fichas.length); en.forEach(function (v, j) { puntos[j] += v * peso; }); }
        if (hay) entendidas++; else raras += ultima ? 0.5 : K.rara;
      });
      var claves = Object.keys(ideas).filter(function (i) { return i !== 'no'; });
      if (!claves.length && !entendidas && !raras) return null;
      fichas.forEach(function (f, j) {
        claves.forEach(function (i) { puntos[j] += (f.tema[i] || 0) * ideas[i]; });
        JUNTAS.forEach(function (x) {
          if (x[1][f.nombre] && x[0].split(' ').every(function (i) { return ideas[i]; })) puntos[j] += x[1][f.nombre];
        });
        // si nombra una sola de las dos, la otra no viene al caso
        if (f.nombre === 'aviso-windows' && ideas.mac && !ideas.windows) puntos[j] *= 0.2;
        if (f.nombre === 'aviso-mac' && ideas.windows && !ideas.mac) puntos[j] *= 0.2;
      });
      if (ideas.fuera) puntos = puntos.map(function (v) { return v * 0.25; }); // las preguntas no lo contestan
      var claro = entendidas / ((entendidas + raras) || 1);
      if (ideas.ajeno || (ideas.otraCosa && !/\bshix\b/.test(texto))) claro *= 0.3;
      var rasgos = {}, ps = palabras.filter(function (p) { return p.length > 2; });
      ps.forEach(function (p, i) { rasgos[tronco(p)] = 1; if (i) rasgos[tronco(ps[i - 1]) + '_' + tronco(p)] = 1; });
      Object.keys(ideas).forEach(function (i) { rasgos['#' + i] = 1; });
      rasgos['?' + Math.min(3, Math.round(raras))] = 1; rasgos['+' + Math.min(4, claves.length)] = 1;
      return { texto: texto, ideas: ideas, claro: claro, puntos: puntos, rasgos: Object.keys(rasgos) };
    }
    // junta los puntos con lo aprendido (js/buscador-palabras.js) y da la chance de cada pregunta; la última es "ninguna"
    function chances(x, ap) {
      var n = fichas.length, v = x.puntos.map(function (p, j) { return p * ap.escala + ap.base[orden[j]]; });
      v.push((1 - x.claro) * ap.duda + ap.base[ap.base.length - 1]);
      x.rasgos.forEach(function (r) {
        var w = ap.pesos[r]; if (!w) return;
        for (var j = 0; j < n; j++) v[j] += w[orden[j]] || 0;
        v[n] += w[ap.base.length - 1] || 0;
      });
      var m = Math.max.apply(null, v), e = v.map(function (y) { return Math.exp(y - m); }), t = e.reduce(function (p, q) { return p + q; }, 0);
      return e.map(function (y) { return y / t; });
    }
    var orden = fichas.map(function (f) { return Object.keys(TEMAS).indexOf(f.nombre); });
    function buscar(escrito, detalle) {
      var x = analizar(escrito); if (!x) return null;
      var c = chances(x, APRENDIDO), n = fichas.length, ninguna = c[n], suyas = c.slice(0, n), max = Math.max.apply(null, suyas);
      if (detalle) detalle({ texto: x.texto, ideas: x.ideas, claro: x.claro, puntos: suyas.map(function (v, j) { return [fichas[j].nombre, Math.round(v * 100)]; }).concat([['ninguna', Math.round(ninguna * 100)]]).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 5) });
      if (ninguna > K.ninguna) return [];
      // si no dijo qué compu tiene, el aviso de Windows y el de Mac van siempre juntos
      if (!x.ideas.mac && !x.ideas.windows) {
        var w = fichas.findIndex(function (f) { return f.nombre === 'aviso-windows'; }), k = fichas.findIndex(function (f) { return f.nombre === 'aviso-mac'; });
        var alto = Math.max(suyas[w], suyas[k]);
        if (w >= 0 && k >= 0 && alto > max * 0.6) { suyas[w] = Math.max(suyas[w], alto * 0.95); suyas[k] = Math.max(suyas[k], alto * 0.95); }
      }
      return suyas.map(function (v, j) { return [v, j]; }).filter(function (y) { return y[0] >= max * K.corte && y[0] > 0.05; })
        .sort(function (p, q) { return q[0] - p[0] || p[1] - q[1]; }).slice(0, 5).map(function (y) { return y[1]; });
    }
    buscar.analizar = analizar; buscar.chances = chances;
    return buscar;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { crear: crear, TEMAS: TEMAS, K: K, tronco: tronco };
  else raiz.SHIX_BUSCADOR = crear;
})(this);
