const postEndpoint = (tag, summary, properties, required) => ({
    post: {
        tags: [tag],
        summary,
        requestBody: {
            required: required.length > 0,
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        required,
                        properties
                    }
                }
            }
        },
        responses: {
            "201": { description: "Registro creado correctamente" },
            "400": { description: "Datos de entrada inválidos" }
        }
    }
});

module.exports = {
    openapi: '3.0.0',
    info: {
        title: 'My API',
        version: '1.0.0',
        description: 'API para saludar y calcular edad',
    },
    paths: {
        "/api/saludo": {
            get: {
                tags: ["General"],
                summary: 'Devuelve un saludo',
                responses: { 
                    200: {
                        description: 'Saludo devuelto correctamente',
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: 'Hola desde mi API'
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/yo": {
            get: {
                tags: ["Ejercicios"], 
                summary: 'Devuelve nombre y carrera',
                responses: {
                    200: {
                        description: 'Presentación correcta',
                        content: {
                            "application/json": {
                                example: {
                                    nombre: "ximena lozada escobar",
                                    carrera: "Ing. de software"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/edad/{anio}": {
            get: {
                tags: ["Ejercicios"],
                summary: 'Devuelve edad de una persona según su año de nacimiento',
                parameters: [
                    {
                        name: "anio",
                        in: "path",
                        required: true,
                        description: "Año de nacimiento de la persona",
                        schema: {
                            type: "integer"
                        }
                    }
                ],
                responses: {
                    200: {
                        description: 'Cálculo de edad exitoso',
                        content: {
                            "application/json": {
                                example: {
                                    anionacimiento: 2006,
                                    edad: 20
                                }
                            }
                        }
                    },
                    400: {
                        description: 'Año inválido (fuera de rango o no es un número)',
                        content: {
                            "application/json": {
                                example: {
                                    error: "Año invalido"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/productos": {
            post: {
                tags: ["Productos"],
                summary: "Crea un producto",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["nombre"],
                                properties: {
                                    nombre: { type: "string", example: "Producto de prueba" }
                                }
                            }
                        }
                    }
                },
                responses: {
                    "201": {
                        description: "Producto creado correctamente",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        id: { type: "integer" },
                                        nombre: { type: "string" }
                                    }
                                },
                                example: { id: 1, nombre: "Producto de prueba" }
                            }
                        }
                    },
                    "400": {
                        description: "El nombre es obligatorio y debe ser texto"
                    }
                }
            }
        },
        "/api/clientes": postEndpoint("Clientes", "Crea un cliente", {
            nombre: { type: "string", example: "Ana Lopez" },
            fecha: { type: "string", format: "date-time", example: "2026-12-03T08:30:00.000Z" },
            createdAt: { type: "string", format: "date-time", example: "2026-12-03T08:30:00.000Z" }
        }, ["nombre", "fecha", "createdAt"]),
        "/api/roles": postEndpoint("Roles", "Crea un rol", {
            nombre: { type: "string", example: "ADMIN" }
        }, ["nombre"]),
        "/api/usuarios": postEndpoint("Usuarios", "Crea un usuario", {
            rolId: { type: "string", example: "1", description: "ID de un rol existente" }
        }, ["rolId"]),
        "/api/socios": postEndpoint("Socios", "Crea un socio", {}, []),
        "/api/planes": postEndpoint("Planes", "Crea un plan", {
            nombre: { type: "string", example: "Mensual" },
            precio: { type: "number", format: "double", example: 29.99 },
            duracionDias: { type: "integer", example: 30 },
            activo: { type: "boolean", example: true }
        }, ["nombre", "precio", "duracionDias"]),
        "/api/membresias": postEndpoint("Membresias", "Crea una membresía", {
            socioId: { type: "string", example: "1", description: "ID de un socio existente" },
            planId: { type: "string", example: "1", description: "ID de un plan existente" },
            fechaInicio: { type: "string", format: "date", example: "2026-12-03" },
            fechaFin: { type: "string", format: "date", example: "2027-01-02" },
            precioPagado: { type: "number", format: "double", example: 29.99 }
        }, ["socioId", "planId", "fechaInicio", "fechaFin", "precioPagado"]),
        "/api/pagos": postEndpoint("Pagos", "Registra un pago", {
            socioId: { type: "string", example: "1", description: "ID de un socio existente" },
            membresiaId: { type: "string", example: "1", description: "ID de una membresía existente" },
            monto: { type: "number", format: "double", example: 29.99 },
            metodo: { type: "string", enum: ["EFECTIVO", "TARJETA", "TRANSFERENCIA", "OTRO"] },
            registradoPorId: { type: "string", example: "1", description: "ID de un usuario existente" },
            estado: { type: "string", enum: ["REGISTRADO", "ANULADO"] },
            fechaPago: { type: "string", format: "date-time" },
            anuladoPorId: { type: "string", example: "1" },
            anuladoEn: { type: "string", format: "date-time" },
            motivoAnulacion: { type: "string", maxLength: 200 }
        }, ["socioId", "membresiaId", "monto", "metodo", "registradoPorId"])
    }
};