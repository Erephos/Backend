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
            "400": { description: "Datos de entrada inválidos o referencia inexistente" },
            "409": { description: "Ya existe un registro con esos datos" },
            "500": { description: "Error interno del servidor" }
        }
    }
});

const openapi = {
    openapi: '3.0.0',
    servers: [{ url: "/", description: "Servidor actual" }],
    info: {
        title: 'Backend de prueba',
        version: '1.0.0',
        description: 'API de ejercicios y administración de un gimnasio.',
    },
    tags: [
        { name: "Sistema", description: "Estado y disponibilidad de la API" },
        { name: "Autenticación", description: "Registro, inicio de sesión y perfil" },
        { name: "Ejercicios", description: "Endpoints de ejercicios" },
        { name: "Productos", description: "Operaciones de productos" },
        { name: "Clientes", description: "Operaciones de clientes" },
        { name: "Roles", description: "Operaciones de roles" },
        { name: "Usuarios", description: "Operaciones de usuarios" },
        { name: "Socios", description: "Operaciones de socios" },
        { name: "Planes", description: "Operaciones de planes" },
        { name: "Membresías", description: "Operaciones de membresías" },
        { name: "Pagos", description: "Operaciones de pagos" },
    ],
    paths: {
        "/api/health": {
            get: {
                tags: ["Sistema"],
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
        "/api/ready": {
            get: {
                tags: ["Sistema"],
                summary: "Comprueba que la API y la base de datos están disponibles",
                responses: {
                    "200": { description: "La base de datos está disponible" },
                    "503": { description: "La base de datos no está disponible" },
                },
            },
        },
        "/api/auth/registro": {
            post: {
                tags: ["Autenticación"],
                summary: "Registra una cuenta",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["nombre", "email", "password"],
                                additionalProperties: false,
                                properties: {
                                    nombre: { type: "string", minLength: 3 },
                                    email: { type: "string", format: "email", maxLength: 320 },
                                    password: { type: "string", minLength: 8 },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "201": { description: "Cuenta creada y token emitido" },
                    "400": { description: "Datos de entrada inválidos" },
                    "409": { description: "El email ya está registrado" },
                    "503": { description: "Autenticación no configurada" },
                },
            },
        },
        "/api/auth/login": {
            post: {
                tags: ["Autenticación"],
                summary: "Inicia sesión",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password"],
                                additionalProperties: false,
                                properties: {
                                    email: { type: "string", format: "email", maxLength: 320 },
                                    password: { type: "string", minLength: 1 },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Inicio de sesión correcto y token emitido" },
                    "400": { description: "Datos de entrada inválidos" },
                    "401": { description: "Credenciales inválidas" },
                    "503": { description: "Autenticación no configurada" },
                },
            },
        },
        "/api/auth/perfil": {
            get: {
                tags: ["Autenticación"],
                summary: "Obtiene la cuenta asociada al token",
                responses: {
                    "200": { description: "Perfil de la cuenta autenticada" },
                    "401": { description: "Token Bearer inválido o ausente" },
                    "404": { description: "Cuenta no encontrada" },
                    "503": { description: "Autenticación no configurada" },
                },
            },
        },
        "/api/saludo": {
            get: {
                tags: ["Ejercicios"],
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
                summary: "Lista productos paginados",
                parameters: [
                    {
                        name: "page",
                        in: "query",
                        schema: { type: "integer", minimum: 1, default: 1 },
                    },
                    {
                        name: "limit",
                        in: "query",
                        schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
                    },
                    {
                        name: "nombre",
                        in: "query",
                        schema: { type: "string", minLength: 1 },
                        description: "Filtra por coincidencia parcial, sin distinguir mayúsculas.",
                    },
                    {
                        name: "minPrecio",
                        in: "query",
                        schema: { type: "number", minimum: 0 },
                    },
                    {
                        name: "maxPrecio",
                        in: "query",
                        schema: { type: "number", minimum: 0 },
                    },
                ],
                responses: {
                    "200": {
                        description: "Página de productos",
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/PaginatedProductos",
                                }
                            }
                        }
                    }
                }
            },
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
        "/api/socios": postEndpoint("Socios", "Crea un socio", {
            nombre: { type: "string", maxLength: 100, example: "Ana Lopez" },
        }, ["nombre"]),
        "/api/planes": postEndpoint("Planes", "Crea un plan", {
            nombre: { type: "string", example: "Mensual" },
            precio: { type: "number", format: "double", example: 29.99 },
            duracionDias: { type: "integer", example: 30 },
            activo: { type: "boolean", example: true }
        }, ["nombre", "precio", "duracionDias"]),
        "/api/membresias": postEndpoint("Membresías", "Crea una membresía", {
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
            fechaPago: { type: "string", format: "date-time" },
        }, ["socioId", "membresiaId", "monto", "metodo", "registradoPorId"])
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
        schemas: {
            PaginatedProductos: {
                type: "object",
                required: ["data", "meta"],
                properties: {
                    data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Producto" },
                    },
                    meta: { $ref: "#/components/schemas/PaginationMeta" },
                },
            },
            PaginationMeta: {
                type: "object",
                required: ["page", "limit", "total", "totalPages"],
                properties: {
                    page: { type: "integer", minimum: 1, example: 1 },
                    limit: { type: "integer", minimum: 1, maximum: 100, example: 20 },
                    total: { type: "integer", minimum: 0, example: 42 },
                    totalPages: { type: "integer", minimum: 0, example: 3 },
                },
            },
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

const resourceRoutes = [
    { path: "clientes", singular: "Cliente", tag: "Clientes", idType: "integer" },
    { path: "roles", singular: "Rol", tag: "Roles", idType: "string" },
    { path: "usuarios", singular: "Usuario", tag: "Usuarios", idType: "string" },
    { path: "socios", singular: "Socio", tag: "Socios", idType: "string" },
    { path: "planes", singular: "Plan", tag: "Planes", idType: "string" },
    {
        path: "membresias",
        singular: "Membresia",
        tag: "Membresías",
        idType: "string",
        listParameters: [
            {
                name: "socioId",
                in: "query",
                description: "Filtra por el ID de un socio existente",
                schema: { type: "string", pattern: "^[1-9][0-9]*$", example: "1" },
            },
            {
                name: "planNombre",
                in: "query",
                description: "Filtra por coincidencia parcial en el nombre del plan",
                schema: { type: "string", minLength: 1, maxLength: 30, example: "Mensual" },
            },
        ],
        responseProperties: {
            socio: { $ref: "#/components/schemas/SocioResource" },
            plan: { $ref: "#/components/schemas/PlanResource" },
        },
    },
    {
        path: "pagos",
        singular: "Pago",
        tag: "Pagos",
        idType: "string",
        responseProperties: {
            estado: { type: "string", enum: ["REGISTRADO", "ANULADO"] },
            anuladoPorId: { type: "string", nullable: true },
            anuladoEn: { type: "string", format: "date-time", nullable: true },
            motivoAnulacion: { type: "string", maxLength: 200, nullable: true },
        },
    },
];

for (const resource of resourceRoutes) {
    const collectionPath = `/api/${resource.path}`;
    const itemPath = `${collectionPath}/{id}`;
    const collection = openapi.paths[collectionPath];
    const requestSchema = collection.post.requestBody.content["application/json"].schema;
    const schemaName = `${resource.singular}Resource`;
    const inputSchemaName = `${resource.singular}Input`;
    const properties = requestSchema.properties || {};

    openapi.components.schemas[schemaName] = {
        type: "object",
        properties: {
            id: { type: resource.idType },
            ...properties,
            ...(resource.responseProperties || {}),
        },
    };
    openapi.components.schemas[inputSchemaName] = {
        type: "object",
        required: requestSchema.required || [],
        additionalProperties: false,
        properties,
    };

    collection.get = {
        tags: [resource.tag],
        summary: `Lista ${resource.path} paginados`,
        parameters: [
            {
                name: "page",
                in: "query",
                schema: { type: "integer", minimum: 1, default: 1 },
            },
            {
                name: "limit",
                in: "query",
                schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
            },
            ...(resource.listParameters || []),
        ],
        responses: {
            "200": {
                description: "Página de registros",
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            required: ["data", "meta"],
                            properties: {
                                data: {
                                    type: "array",
                                    items: { $ref: `#/components/schemas/${schemaName}` },
                                },
                                meta: { $ref: "#/components/schemas/PaginationMeta" },
                            },
                        },
                    },
                },
            },
        },
    };

    const itemOperations = {
        parameters: [{
            name: "id",
            in: "path",
            required: true,
            schema: resource.idType === "string"
                ? { type: "string", pattern: "^[1-9][0-9]*$" }
                : { type: "integer", minimum: 1 },
        }],
        get: {
            tags: [resource.tag],
            summary: `Obtiene un registro de ${resource.path}`,
            responses: {
                "200": {
                    description: "Registro encontrado",
                    content: {
                        "application/json": {
                            schema: { $ref: `#/components/schemas/${schemaName}` },
                        },
                    },
                },
                "400": { description: "ID inválido" },
                "404": { description: "Registro no encontrado" },
            },
        },
        delete: {
            tags: [resource.tag],
            summary: `Elimina un registro de ${resource.path}`,
            responses: {
                "204": { description: "Registro eliminado" },
                "400": { description: "ID inválido o el registro tiene relaciones" },
                "404": { description: "Registro no encontrado" },
            },
        },
    };

    if (!resource.readOnly) {
        itemOperations.put = {
            tags: [resource.tag],
            summary: `Reemplaza un registro de ${resource.path}`,
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: { $ref: `#/components/schemas/${inputSchemaName}` },
                    },
                },
            },
            responses: {
                "200": { description: "Registro actualizado" },
                "400": { description: "Datos de entrada inválidos" },
                "404": { description: "Registro no encontrado" },
            },
        };
        itemOperations.patch = {
            tags: [resource.tag],
            summary: `Actualiza parcialmente un registro de ${resource.path}`,
            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            minProperties: 1,
                            additionalProperties: false,
                            properties,
                        },
                    },
                },
            },
            responses: {
                "200": { description: "Registro actualizado" },
                "400": { description: "Datos de entrada inválidos" },
                "404": { description: "Registro no encontrado" },
            },
        };
    }

    openapi.paths[itemPath] = itemOperations;
}

openapi.paths["/api/pagos/{id}/anular"] = {
    post: {
        tags: ["Pagos"],
        summary: "Anula un pago registrado",
        parameters: [{
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", pattern: "^[1-9][0-9]*$" },
        }],
        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        required: ["anuladoPorId", "motivoAnulacion"],
                        additionalProperties: false,
                        properties: {
                            anuladoPorId: { type: "string", example: "1" },
                            motivoAnulacion: { type: "string", minLength: 1, maxLength: 200 },
                        },
                    },
                },
            },
        },
        responses: {
            "200": { description: "Pago anulado" },
            "400": { description: "ID o datos de anulación inválidos" },
            "404": { description: "Pago no encontrado" },
            "409": { description: "El pago ya está anulado" },
        },
    },
};

const publicPaths = new Set([
    "/api/health",
    "/api/ready",
    "/api/auth/registro",
    "/api/auth/register",
    "/api/auth/login",
    "/api/saludo",
    "/api/yo",
    "/api/edad/{anio}",
]);
for (const [path, operations] of Object.entries(openapi.paths)) {
    for (const [method, operation] of Object.entries(operations)) {
        if (!operation || typeof operation !== "object" || !operation.tags) continue;
        if (publicPaths.has(path)) continue;
        if ((path === "/api/productos" || path === "/api/productos/{id}") && method === "get") continue;
        operation.security = [{ bearerAuth: [] }];
        operation.responses["401"] = { description: "Token Bearer inválido o ausente" };
        operation.responses["503"] = { description: "Autenticación no configurada" };
        if (["put", "patch", "delete"].includes(method)) {
            operation.responses["403"] = { description: "Se requieren permisos de administrador" };
        }
    }
}
openapi.paths["/api/auth/register"] = openapi.paths["/api/auth/registro"];

module.exports = openapi;