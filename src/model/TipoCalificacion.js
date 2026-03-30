const mongoose = require('mongoose');

// Elemento evaluable dentro de un periodo.
const esquemaElemento = new mongoose.Schema(
  {
    codigo: { type: String, required: true },
    nombre: String,
    descripcion: String,
    esObligatorio: { type: Boolean, default: true },
    rango: {
      minimo: { type: Number, default: 1 },
      maximo: { type: Number, default: 10 }
    },
    peso: Number,
    visible: { type: Boolean, default: true }
  },
  { _id: false }
);

// Define periodos de evaluacion y su configuracion de trayectoria.
const esquemaPeriodo = new mongoose.Schema(
  {
    numero: Number,
    nombre: String,
    tipo: {
      type: String,
      enum: ['Informe', 'Cuatrimestre', 'Intensificacion', 'NotaFinal']
    },
    elementosCalificacion: [esquemaElemento],
    trayectoriaOpciones: [String],
    fechaCierre: Date,
    activo: { type: Boolean, default: true },
    orden: Number
  },
  { _id: false }
);

// Documento de reglas de evaluacion de una escuela.
const esquemaTipoCalificacion = new mongoose.Schema(
  {
    nombre: { type: String, required: true, unique: true },
    descripcion: String,
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
    periodos: [esquemaPeriodo],
    permiteModoLibre: { type: Boolean, default: true },
    permiteCambioDeOrientacion: { type: Boolean, default: true },
    porcentajeMinimoParaPromocion: { type: Number, default: 70 },
    notaMinimaParaAprobar: { type: Number, default: 6 },
    reglasPromocion: {
      condicionEDTE: String,
      condicionPromovido: String,
      condicionPromovidoConMaterias: String
    },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
    modificadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
    versionNumero: { type: Number, default: 1 },
    esActivo: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('TipoCalificacion', esquemaTipoCalificacion);
