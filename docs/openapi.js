const postEndpoint = (summary, properties, required) => ({
    post: {
        tags: ["POST"],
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
            "400": { description: "Datos de entrada inválidos o referencia inexistente" },
            "409": { description: "Ya existe un registro con esos datos" },
            "500": { description: "Error interno del servidor" }
        }
    }
});

module.exports = {
    openapi: '3.0.0',
    servers: [{ url: "/", description: "Servidor actual" }],
    info: {
        title: 'Backend de prueba',
        version: '1.0.0',
        description: 'API de ejercicios y administración de un gimnasio.',
    },
    tags: [
        { name: "General", description: "Estado y salud de la API" },
        { name: "Ejercicios", description: "Endpoints de ejercicios" },
        { name: "POST", description: "Creación de registros" },
        { name: "Productos", description: "Operaciones CRUD de productos" },
    ],
    paths: {
        "/api/health": {
            get: {
                tags: ["General"],
                summary: "Comprueba que la API está disponible",
                responses: {
                    200: {
                        description: "La API está disponible",
                        content: {
                            "application/json": {
                                example: { estado: "ok" }
                            }
                        }
                    }
                }
            }
        },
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
            get: {
                tags: ["Productos"],
                summary: "Lista todos los productos",
                responses: {
                    "200": {
                        description: "Productos encontrados",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: { $ref: "#/components/schemas/Producto" }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["POST"],
                summary: "Crea un producto",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["nombre"],
                                properties: {
                                    nombre: { type: "string", example: "Producto de prueba" },
                                    precio: { type: "number", format: "float", minimum: 0, example: 19.99 },
                                    stock: { type: "integer", minimum: 0, example: 10 }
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
                                schema: { $ref: "#/components/schemas/Producto" },
                                example: { id: 1, nombre: "Producto de prueba", precio: 19.99, stock: 10 }
                            }
                        }
                    },
                    "400": { $ref: "#/components/responses/ValidationError" },
                    "409": { description: "Conflicto por un valor único duplicado" },
                    "500": { description: "Error interno del servidor" }
                }
            }
        },
        "/api/productos/{id}": {
            parameters: [{
                name: "id",
                in: "path",
                required: true,
                schema: { type: "integer", minimum: 1 },
                description: "ID entero positivo del producto"
            }],
            get: {
                tags: ["Productos"],
                summary: "Obtiene un producto",
                responses: {
                    "200": {
                        description: "Producto encontrado",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/Producto" }
                            }
                        }
                    },
                    "400": { $ref: "#/components/responses/ValidationError" },
                    "404": { description: "Producto no encontrado" }
                }
            },
            put: {
                tags: ["Productos"],
                summary: "Reemplaza todos los campos del producto",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/ProductoInput" }
                        }
                    }
                },
                responses: {
                    "200": { description: "Producto actualizado" },
                    "400": { $ref: "#/components/responses/ValidationError" },
                    "404": { description: "Producto no encontrado" }
                }
            },
            patch: {
                tags: ["Productos"],
                summary: "Actualiza uno o más campos del producto",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/ProductoPatchInput" },
                            example: { stock: 12 }
                        }
                    }
                },
                responses: {
                    "200": { description: "Producto actualizado" },
                    "400": { $ref: "#/components/responses/ValidationError" },
                    "404": { description: "Producto no encontrado" }
                }
            },
            delete: {
                tags: ["Productos"],
                summary: "Elimina un producto",
                responses: {
                    "204": { description: "Producto eliminado" },
                    "400": { $ref: "#/components/responses/ValidationError" },
                    "404": { description: "Producto no encontrado" }
                }
            }
        },
        "/api/clientes": postEndpoint("Crea un cliente", {
            nombre: { type: "string", example: "Ana Lopez" },
            fecha: { type: "string", format: "date-time", example: "2026-12-03T08:30:00.000Z" },
            createdAt: { type: "string", format: "date-time", example: "2026-12-03T08:30:00.000Z" }
        }, ["nombre", "fecha", "createdAt"]),
        "/api/roles": postEndpoint("Crea un rol", {
            nombre: { type: "string", example: "ADMIN" }
        }, ["nombre"]),
        "/api/usuarios": postEndpoint("Crea un usuario", {
            rolId: { type: "string", example: "1", description: "ID de un rol existente" }
        }, ["rolId"]),
        "/api/socios": postEndpoint("Crea un socio", {}, []),
        "/api/planes": postEndpoint("Crea un plan", {
            nombre: { type: "string", example: "Mensual" },
            precio: { type: "number", format: "double", example: 29.99 },
            duracionDias: { type: "integer", example: 30 },
            activo: { type: "boolean", example: true }
        }, ["nombre", "precio", "duracionDias"]),
        "/api/membresias": postEndpoint("Crea una membresía", {
            socioId: { type: "string", example: "1", description: "ID de un socio existente" },
            planId: { type: "string", example: "1", description: "ID de un plan existente" },
            fechaInicio: { type: "string", format: "date", example: "2026-12-03" },
            fechaFin: { type: "string", format: "date", example: "2027-01-02" },
            precioPagado: { type: "number", format: "double", example: 29.99 }
        }, ["socioId", "planId", "fechaInicio", "fechaFin", "precioPagado"]),
        "/api/pagos": postEndpoint("Registra un pago", {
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
    },
    components: {
        schemas: {
            Producto: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    nombre: { type: "string", example: "Producto de prueba" },
                    precio: { type: "number", format: "float", example: 19.99 },
                    stock: { type: "integer", example: 10 }
                }
            },
            ProductoInput: {
                type: "object",
                required: ["nombre", "precio", "stock"],
                additionalProperties: false,
                properties: {
                    nombre: { type: "string", minLength: 1, example: "Producto de prueba" },
                    precio: { type: "number", format: "float", minimum: 0, example: 19.99 },
                    stock: { type: "integer", minimum: 0, example: 10 }
                }
            },
            ProductoPatchInput: {
                type: "object",
                additionalProperties: false,
                minProperties: 1,
                properties: {
                    nombre: { type: "string", minLength: 1, example: "Producto actualizado" },
                    precio: { type: "number", format: "float", minimum: 0, example: 19.99 },
                    stock: { type: "integer", minimum: 0, example: 10 }
                }
            },
            ValidationError: {
                type: "object",
                properties: {
                    error: { type: "string", example: "Datos de entrada inválidos." },
                    details: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                field: { type: "string", example: "stock" },
                                message: { type: "string", example: "Invalid input: expected number, received string" }
                            }
                        }
                    }
                }
            }
        },
        responses: {
            ValidationError: {
                description: "Datos de entrada inválidos",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ValidationError" }
                    }
                }
            }
        }
    }
};