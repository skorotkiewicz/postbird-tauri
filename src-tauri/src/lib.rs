use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use sqlx::{PgPool, Row, Column};
use sqlx::types::chrono::Utc;

#[derive(Debug, Serialize, Deserialize)]
struct ConnectionOptions {
    host: String,
    port: u16,
    database: String,
    username: String,
    password: String,
    ssl: bool,
    tab_name: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct QueryResult {
    success: bool,
    data: Option<QueryData>,
    error: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct QueryData {
    row_count: i64,
    fields: Vec<FieldInfo>,
    rows: Vec<HashMap<String, String>>,
}

#[derive(Debug, Serialize, Deserialize)]
struct FieldInfo {
    name: String,
    data_type: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct ConnectionTestResult {
    success: bool,
    error: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct UpdateValueRequest {
    connection_string: String,
    table_name: String,
    ctid: String,
    field_name: String,
    value: Option<String>,
    is_null: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct InsertRowRequest {
    connection_string: String,
    table_name: String,
    values: std::collections::HashMap<String, Option<String>>,
}

#[derive(Debug, Serialize, Deserialize)]
struct DeleteRowRequest {
    connection_string: String,
    table_name: String,
    ctid: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct CrudResult {
    success: bool,
    error: Option<String>,
    row_count: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize)]
struct TableStructure {
    columns: Vec<ColumnInfo>,
    indexes: Vec<IndexInfo>,
    constraints: Vec<ConstraintInfo>,
}

#[derive(Debug, Serialize, Deserialize)]
struct ColumnInfo {
    column_name: String,
    data_type: String,
    character_maximum_length: Option<i32>,
    column_default: Option<String>,
    is_primary_key: bool,
    is_nullable: bool,
    ordinal_position: i32,
}

#[derive(Debug, Serialize, Deserialize)]
struct IndexInfo {
    index_name: String,
    is_primary: bool,
    is_unique: bool,
    columns: Vec<String>,
    index_type: String,
    is_valid: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct ConstraintInfo {
    constraint_name: String,
    constraint_type: String,
    source: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct TableInfo {
    table_name: String,
    table_type: String,
    row_count: Option<i64>,
    size_bytes: Option<i64>,
    description: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct UserInfo {
    username: String,
    is_superuser: bool,
    can_create_db: bool,
    can_create_role: bool,
    can_login: bool,
    valid_until: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct ExtensionInfo {
    name: String,
    version: String,
    description: Option<String>,
    installed: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct ProcedureInfo {
    name: String,
    return_type: String,
    arguments: String,
    language: String,
    source: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct ExportRequest {
    connection_string: String,
    database_name: String,
    export_data: bool,
    export_structure: bool,
    export_owners: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct ImportRequest {
    connection_string: String,
    sql_content: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct FileOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct CreateTableRequest {
    connection_string: String,
    table_name: String,
    columns: Vec<ColumnDefinition>,
}

#[derive(Debug, Serialize, Deserialize)]
struct ColumnDefinition {
    name: String,
    data_type: String,
    is_nullable: bool,
    default_value: Option<String>,
    is_primary_key: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct DropTableRequest {
    connection_string: String,
    table_name: String,
    cascade: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct AddColumnRequest {
    connection_string: String,
    table_name: String,
    column: ColumnDefinition,
}

#[derive(Debug, Serialize, Deserialize)]
struct DropColumnRequest {
    connection_string: String,
    table_name: String,
    column_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct TableOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct CreateIndexRequest {
    connection_string: String,
    index_name: String,
    table_name: String,
    columns: Vec<String>,
    index_type: String,
    is_unique: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct DropIndexRequest {
    connection_string: String,
    index_name: String,
    table_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct IndexOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct CreateUserRequest {
    connection_string: String,
    username: String,
    password: String,
    is_superuser: bool,
    can_create_db: bool,
    can_create_role: bool,
    can_login: bool,
    valid_until: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct DropUserRequest {
    connection_string: String,
    username: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct AlterUserRequest {
    connection_string: String,
    username: String,
    new_password: Option<String>,
    is_superuser: Option<bool>,
    can_create_db: Option<bool>,
    can_create_role: Option<bool>,
    can_login: Option<bool>,
    valid_until: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct UserOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct QueryBuilderRequest {
    connection_string: String,
    table_name: String,
    columns: Vec<String>,
    conditions: Vec<QueryCondition>,
    order_by: Vec<String>,
    limit: Option<u32>,
}

#[derive(Debug, Serialize, Deserialize)]
struct QueryCondition {
    column: String,
    operator: String,
    value: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct DataGeneratorRequest {
    connection_string: String,
    table_name: String,
    row_count: u32,
    column_data: Vec<ColumnData>,
}

#[derive(Debug, Serialize, Deserialize)]
struct ColumnData {
    column_name: String,
    data_type: String,
    generator_type: String,
    min_value: Option<String>,
    max_value: Option<String>,
    pattern: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct SchemaCompareRequest {
    connection_string: String,
    source_schema: String,
    target_schema: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct ToolOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
    data: Option<String>,
}

// Test database connection
#[tauri::command]
async fn test_connection(connection_string: String, _options: ConnectionOptions) -> ConnectionTestResult {
    println!("Attempting to connect with: {}", connection_string);
    
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            println!("Connection established successfully");
            
            // Test the connection with a simple query
            match sqlx::query("SELECT 1").fetch_one(&pool).await {
                Ok(_) => {
                    println!("Test query executed successfully");
                    ConnectionTestResult {
                        success: true,
                        error: None,
                    }
                },
                Err(e) => {
                    println!("Test query failed: {}", e);
                    ConnectionTestResult {
                        success: false,
                        error: Some(e.to_string()),
                    }
                },
            }
        }
        Err(e) => {
            println!("Connection failed: {}", e);
            ConnectionTestResult {
                success: false,
                error: Some(e.to_string()),
            }
        }
    }
}

// Execute SQL query
#[tauri::command]
async fn execute_query(connection_string: String, query: String) -> QueryResult {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let row_count = rows.len() as i64;
                    
                    if rows.is_empty() {
                        return QueryResult {
                            success: true,
                            data: Some(QueryData {
                                row_count: 0,
                                fields: vec![],
                                rows: vec![],
                            }),
                            error: None,
                        };
                    }

                    // Get field information from the first row
                    let fields: Vec<FieldInfo> = rows[0]
                        .columns()
                        .iter()
                        .map(|col| FieldInfo {
                            name: col.name().to_string(),
                            data_type: format!("{:?}", col.type_info()),
                        })
                        .collect();

                    // Convert rows to HashMap format
                    let mut result_rows = Vec::new();
                    for row in rows {
                        let mut row_map = HashMap::new();
                        for col in row.columns() {
                            let value: Option<String> = row.try_get(col.name()).ok();
                            row_map.insert(col.name().to_string(), value.unwrap_or_else(|| "NULL".to_string()));
                        }
                        // Add ctid for row operations
                        if let Ok(ctid) = row.try_get::<String, _>("ctid") {
                            row_map.insert("ctid".to_string(), ctid);
                        }
                        result_rows.push(row_map);
                    }

                    QueryResult {
                        success: true,
                        data: Some(QueryData {
                            row_count,
                            fields,
                            rows: result_rows,
                        }),
                        error: None,
                    }
                }
                Err(e) => QueryResult {
                    success: false,
                    data: None,
                    error: Some(e.to_string()),
                },
            }
        }
        Err(e) => QueryResult {
            success: false,
            data: None,
            error: Some(e.to_string()),
        },
    }
}

// Get database information
#[tauri::command]
async fn get_databases(connection_string: String) -> Result<Vec<String>, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            match sqlx::query("SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname")
                .fetch_all(&pool)
                .await
            {
                Ok(rows) => {
                    let databases: Vec<String> = rows
                        .iter()
                        .map(|row| row.get::<String, _>("datname"))
                        .collect();
                    Ok(databases)
                }
                Err(e) => Err(e.to_string()),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Get tables for a database
#[tauri::command]
async fn get_tables(connection_string: String, schema: Option<String>) -> Result<Vec<String>, String> {
    let query = match schema {
        Some(schema_name) => format!(
            "SELECT tablename FROM pg_tables WHERE schemaname = '{}' ORDER BY tablename",
            schema_name
        ),
        None => "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename".to_string(),
    };
    
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let tables: Vec<String> = rows
                        .iter()
                        .map(|row| row.get::<String, _>("tablename"))
                        .collect();
                    Ok(tables)
                }
                Err(e) => Err(e.to_string()),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Update a single field value
#[tauri::command]
async fn update_value(request: UpdateValueRequest) -> CrudResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let sql = if request.is_null {
                format!(
                    "UPDATE \"{}\" SET \"{}\" = NULL WHERE ctid = '{}'",
                    request.table_name, request.field_name, request.ctid
                )
            } else {
                let value = request.value.unwrap_or_else(|| "NULL".to_string());
                format!(
                    "UPDATE \"{}\" SET \"{}\" = '{}' WHERE ctid = '{}'",
                    request.table_name, request.field_name, value.replace("'", "''"), request.ctid
                )
            };

            match sqlx::query(&sql).execute(&pool).await {
                Ok(result) => CrudResult {
                    success: true,
                    error: None,
                    row_count: Some(result.rows_affected() as i64),
                },
                Err(e) => CrudResult {
                    success: false,
                    error: Some(e.to_string()),
                    row_count: None,
                },
            }
        }
        Err(e) => CrudResult {
            success: false,
            error: Some(e.to_string()),
            row_count: None,
        },
    }
}

// Insert a new row
#[tauri::command]
async fn insert_row(request: InsertRowRequest) -> CrudResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let columns: Vec<String> = request.values.keys().map(|k| format!("\"{}\"", k)).collect();
            let values: Vec<String> = request.values.values().map(|v| {
                match v {
                    Some(val) => format!("'{}'", val.replace("'", "''")),
                    None => "NULL".to_string(),
                }
            }).collect();

            let sql = format!(
                "INSERT INTO \"{}\" ({}) VALUES ({})",
                request.table_name,
                columns.join(", "),
                values.join(", ")
            );

            match sqlx::query(&sql).execute(&pool).await {
                Ok(result) => CrudResult {
                    success: true,
                    error: None,
                    row_count: Some(result.rows_affected() as i64),
                },
                Err(e) => CrudResult {
                    success: false,
                    error: Some(e.to_string()),
                    row_count: None,
                },
            }
        }
        Err(e) => CrudResult {
            success: false,
            error: Some(e.to_string()),
            row_count: None,
        },
    }
}

// Delete a row
#[tauri::command]
async fn delete_row(request: DeleteRowRequest) -> CrudResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let sql = format!(
                "DELETE FROM \"{}\" WHERE ctid = '{}'",
                request.table_name, request.ctid
            );

            match sqlx::query(&sql).execute(&pool).await {
                Ok(result) => CrudResult {
                    success: true,
                    error: None,
                    row_count: Some(result.rows_affected() as i64),
                },
                Err(e) => CrudResult {
                    success: false,
                    error: Some(e.to_string()),
                    row_count: None,
                },
            }
        }
        Err(e) => CrudResult {
            success: false,
            error: Some(e.to_string()),
            row_count: None,
        },
    }
}

// Get table structure (columns, indexes, constraints)
#[tauri::command]
async fn get_table_structure(connection_string: String, table_name: String) -> Result<TableStructure, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            // First check if table exists
            let table_exists_query = format!(
                "SELECT EXISTS (
                    SELECT 1 FROM information_schema.tables 
                    WHERE table_name = '{}' AND table_schema = 'public'
                )",
                table_name
            );
            
            let table_exists: bool = match sqlx::query_scalar(&table_exists_query).fetch_one(&pool).await {
                Ok(exists) => exists,
                Err(e) => {
                    println!("Error checking if table exists: {}", e);
                    return Err(format!("Failed to check if table exists: {}", e));
                }
            };
            
            if !table_exists {
                return Err(format!("Table '{}' does not exist in schema 'public'", table_name));
            }

            // Get columns (simplified version without primary key detection for now)
            let columns_query = format!(
                "SELECT 
                    column_name, data_type, character_maximum_length, column_default,
                    false as is_primary_key,
                    is_nullable, ordinal_position
                FROM information_schema.columns
                WHERE table_name = '{}' AND table_schema = 'public'
                ORDER BY ordinal_position",
                table_name
            );

            let columns: Vec<ColumnInfo> = match sqlx::query(&columns_query).fetch_all(&pool).await {
                Ok(rows) => {
                    rows.iter().map(|row| ColumnInfo {
                        column_name: row.get("column_name"),
                        data_type: row.get("data_type"),
                        character_maximum_length: row.get("character_maximum_length"),
                        column_default: row.get("column_default"),
                        is_primary_key: row.get("is_primary_key"),
                        is_nullable: row.get::<String, _>("is_nullable") == "YES",
                        ordinal_position: row.get("ordinal_position"),
                    }).collect()
                }
                Err(e) => return Err(format!("Failed to fetch columns: {}", e)),
            };

            // Get indexes
            let indexes_query = format!(
                "SELECT 
                    idx.relname as index_name,
                    i.indisprimary as is_primary,
                    i.indisunique as is_unique,
                    i.indisvalid as is_valid,
                    pg_get_indexdef(i.indexrelid) as index_def
                FROM pg_index i
                JOIN pg_class c ON c.oid = i.indrelid
                JOIN pg_class idx ON idx.oid = i.indexrelid
                JOIN pg_namespace n ON n.oid = c.relnamespace
                WHERE c.relname = '{}' AND n.nspname = 'public'",
                table_name
            );

            let indexes: Vec<IndexInfo> = match sqlx::query(&indexes_query).fetch_all(&pool).await {
                Ok(rows) => {
                    rows.iter().map(|row| IndexInfo {
                        index_name: row.get("index_name"),
                        is_primary: row.get("is_primary"),
                        is_unique: row.get("is_unique"),
                        is_valid: row.get("is_valid"),
                        columns: vec![], // TODO: Extract columns from index_def
                        index_type: "btree".to_string(), // TODO: Extract from index_def
                    }).collect()
                }
                Err(e) => return Err(format!("Failed to fetch indexes: {}", e)),
            };

            // Get constraints
            let constraints_query = format!(
                "SELECT 
                    tc.constraint_name,
                    tc.constraint_type,
                    pg_get_constraintdef(cc.oid) as source
                FROM information_schema.table_constraints tc
                JOIN pg_constraint cc ON tc.constraint_name = cc.conname
                WHERE tc.table_name = '{}' AND tc.table_schema = 'public'",
                table_name
            );

            let constraints: Vec<ConstraintInfo> = match sqlx::query(&constraints_query).fetch_all(&pool).await {
                Ok(rows) => {
                    rows.iter().map(|row| ConstraintInfo {
                        constraint_name: row.get("constraint_name"),
                        constraint_type: row.get("constraint_type"),
                        source: row.get("source"),
                    }).collect()
                }
                Err(e) => return Err(format!("Failed to fetch constraints: {}", e)),
            };

            Ok(TableStructure {
                columns,
                indexes,
                constraints,
            })
        }
        Err(e) => Err(e.to_string()),
    }
}

// Get table info (row count, size, etc.)
#[tauri::command]
async fn get_table_info(connection_string: String, table_name: String) -> Result<TableInfo, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            let query = format!(
                "SELECT 
                    '{}' as table_name,
                    'TABLE' as table_type,
                    n_tup_ins - n_tup_del as row_count,
                    pg_total_relation_size('{}') as size_bytes
                FROM pg_stat_user_tables 
                WHERE relname = '{}'",
                table_name, table_name, table_name
            );

            match sqlx::query(&query).fetch_one(&pool).await {
                Ok(row) => Ok(TableInfo {
                    table_name: row.get("table_name"),
                    table_type: row.get("table_type"),
                    row_count: row.get("row_count"),
                    size_bytes: row.get("size_bytes"),
                    description: None,
                }),
                Err(e) => Err(e.to_string()),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Get users
#[tauri::command]
async fn get_users(connection_string: String) -> Result<Vec<UserInfo>, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            let query = "SELECT 
                rolname as username,
                rolsuper as is_superuser,
                rolcreatedb as can_create_db,
                rolcreaterole as can_create_role,
                rolcanlogin as can_login,
                rolvaliduntil::text as valid_until
            FROM pg_roles
            ORDER BY rolname";

            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let users = rows.iter().map(|row| UserInfo {
                        username: row.get("username"),
                        is_superuser: row.get("is_superuser"),
                        can_create_db: row.get("can_create_db"),
                        can_create_role: row.get("can_create_role"),
                        can_login: row.get("can_login"),
                        valid_until: row.get("valid_until"),
                    }).collect();
                    Ok(users)
                }
                Err(e) => Err(format!("Failed to fetch users: {}", e)),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Get extensions
#[tauri::command]
async fn get_extensions(connection_string: String) -> Result<Vec<ExtensionInfo>, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            let query = "SELECT 
                e.extname as name,
                e.extversion as version,
                obj_description(e.oid, 'pg_extension') as description,
                true as installed
            FROM pg_extension e
            ORDER BY e.extname";

            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let extensions = rows.iter().map(|row| ExtensionInfo {
                        name: row.get("name"),
                        version: row.get("version"),
                        description: row.get("description"),
                        installed: row.get("installed"),
                    }).collect();
                    Ok(extensions)
                }
                Err(e) => Err(e.to_string()),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Get procedures/functions
#[tauri::command]
async fn get_procedures(connection_string: String) -> Result<Vec<ProcedureInfo>, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            let query = "SELECT 
                p.proname as name,
                pg_get_function_result(p.oid) as return_type,
                pg_get_function_arguments(p.oid) as arguments,
                l.lanname as language,
                pg_get_functiondef(p.oid) as source
            FROM pg_proc p
            JOIN pg_language l ON p.prolang = l.oid
            WHERE p.prokind = 'f'
            ORDER BY p.proname";

            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let procedures = rows.iter().map(|row| ProcedureInfo {
                        name: row.get("name"),
                        return_type: row.get("return_type"),
                        arguments: row.get("arguments"),
                        language: row.get("language"),
                        source: row.get("source"),
                    }).collect();
                    Ok(procedures)
                }
                Err(e) => Err(e.to_string()),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Create table
#[tauri::command]
async fn create_table(request: CreateTableRequest) -> TableOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut create_sql = format!("CREATE TABLE \"{}\" (\n", request.table_name);
            
            let mut column_definitions = Vec::new();
            let mut primary_keys = Vec::new();
            
            for column in &request.columns {
                let mut col_def = format!("\"{}\" {}", column.name, column.data_type);
                
                if !column.is_nullable {
                    col_def.push_str(" NOT NULL");
                }
                
                if let Some(ref default) = column.default_value {
                    col_def.push_str(&format!(" DEFAULT {}", default));
                }
                
                column_definitions.push(col_def);
                
                if column.is_primary_key {
                    primary_keys.push(format!("\"{}\"", column.name));
                }
            }
            
            create_sql.push_str(&column_definitions.join(",\n"));
            
            if !primary_keys.is_empty() {
                create_sql.push_str(&format!(",\nPRIMARY KEY ({})", primary_keys.join(", ")));
            }
            
            create_sql.push_str("\n);");
            
            match sqlx::query(&create_sql).execute(&pool).await {
                Ok(_) => TableOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Table '{}' created successfully", request.table_name)),
                },
                Err(e) => TableOperationResult {
                    success: false,
                    error: Some(format!("Failed to create table: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => TableOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Drop table
#[tauri::command]
async fn drop_table(request: DropTableRequest) -> TableOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let cascade_clause = if request.cascade { " CASCADE" } else { "" };
            let drop_sql = format!("DROP TABLE \"{}\"{}", request.table_name, cascade_clause);
            
            match sqlx::query(&drop_sql).execute(&pool).await {
                Ok(_) => TableOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Table '{}' dropped successfully", request.table_name)),
                },
                Err(e) => TableOperationResult {
                    success: false,
                    error: Some(format!("Failed to drop table: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => TableOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Add column to table
#[tauri::command]
async fn add_column(request: AddColumnRequest) -> TableOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut alter_sql = format!(
                "ALTER TABLE \"{}\" ADD COLUMN \"{}\" {}",
                request.table_name, request.column.name, request.column.data_type
            );
            
            if !request.column.is_nullable {
                alter_sql.push_str(" NOT NULL");
            }
            
            if let Some(ref default) = request.column.default_value {
                alter_sql.push_str(&format!(" DEFAULT {}", default));
            }
            
            match sqlx::query(&alter_sql).execute(&pool).await {
                Ok(_) => {
                    // If it's a primary key, add the constraint separately
                    if request.column.is_primary_key {
                        let pk_sql = format!(
                            "ALTER TABLE \"{}\" ADD PRIMARY KEY (\"{}\")",
                            request.table_name, request.column.name
                        );
                        
                        match sqlx::query(&pk_sql).execute(&pool).await {
                            Ok(_) => TableOperationResult {
                                success: true,
                                error: None,
                                message: Some(format!("Column '{}' added successfully", request.column.name)),
                            },
                            Err(e) => TableOperationResult {
                                success: false,
                                error: Some(format!("Failed to add primary key constraint: {}", e)),
                                message: None,
                            },
                        }
                    } else {
                        TableOperationResult {
                            success: true,
                            error: None,
                            message: Some(format!("Column '{}' added successfully", request.column.name)),
                        }
                    }
                }
                Err(e) => TableOperationResult {
                    success: false,
                    error: Some(format!("Failed to add column: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => TableOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Drop column from table
#[tauri::command]
async fn drop_column(request: DropColumnRequest) -> TableOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let drop_sql = format!(
                "ALTER TABLE \"{}\" DROP COLUMN \"{}\"",
                request.table_name, request.column_name
            );
            
            match sqlx::query(&drop_sql).execute(&pool).await {
                Ok(_) => TableOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Column '{}' dropped successfully", request.column_name)),
                },
                Err(e) => TableOperationResult {
                    success: false,
                    error: Some(format!("Failed to drop column: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => TableOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Create index
#[tauri::command]
async fn create_index(request: CreateIndexRequest) -> IndexOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            if request.columns.is_empty() {
                return IndexOperationResult {
                    success: false,
                    error: Some("At least one column is required for the index".to_string()),
                    message: None,
                };
            }

            let unique_clause = if request.is_unique { "UNIQUE " } else { "" };
            let columns_str = request.columns.iter()
                .map(|col| format!("\"{}\"", col))
                .collect::<Vec<_>>()
                .join(", ");

            let create_sql = format!(
                "CREATE {}INDEX \"{}\" ON \"{}\" USING {} ({})",
                unique_clause,
                request.index_name,
                request.table_name,
                request.index_type,
                columns_str
            );

            match sqlx::query(&create_sql).execute(&pool).await {
                Ok(_) => IndexOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Index '{}' created successfully", request.index_name)),
                },
                Err(e) => IndexOperationResult {
                    success: false,
                    error: Some(format!("Failed to create index: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => IndexOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Drop index
#[tauri::command]
async fn drop_index(request: DropIndexRequest) -> IndexOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let drop_sql = format!("DROP INDEX \"{}\"", request.index_name);

            match sqlx::query(&drop_sql).execute(&pool).await {
                Ok(_) => IndexOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Index '{}' dropped successfully", request.index_name)),
                },
                Err(e) => IndexOperationResult {
                    success: false,
                    error: Some(format!("Failed to drop index: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => IndexOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Get table columns for index creation
#[tauri::command]
async fn get_table_columns(connection_string: String, table_name: String) -> Result<Vec<String>, String> {
    match PgPool::connect(&connection_string).await {
        Ok(pool) => {
            let query = format!(
                "SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = '{}' AND table_schema = 'public'
                ORDER BY ordinal_position",
                table_name
            );

            match sqlx::query(&query).fetch_all(&pool).await {
                Ok(rows) => {
                    let columns: Vec<String> = rows.iter()
                        .map(|row| row.get("column_name"))
                        .collect();
                    Ok(columns)
                }
                Err(e) => Err(format!("Failed to fetch columns: {}", e)),
            }
        }
        Err(e) => Err(e.to_string()),
    }
}

// Create user
#[tauri::command]
async fn create_user(request: CreateUserRequest) -> UserOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut create_sql = format!("CREATE ROLE \"{}\"", request.username);
            
            if !request.password.is_empty() {
                create_sql.push_str(&format!(" WITH LOGIN PASSWORD '{}'", request.password));
            } else if request.can_login {
                create_sql.push_str(" WITH LOGIN");
            } else {
                create_sql.push_str(" WITH NOLOGIN");
            }
            
            if request.is_superuser {
                create_sql.push_str(" SUPERUSER");
            }
            
            if request.can_create_db {
                create_sql.push_str(" CREATEDB");
            }
            
            if request.can_create_role {
                create_sql.push_str(" CREATEROLE");
            }
            
            if let Some(ref valid_until) = request.valid_until {
                if !valid_until.is_empty() {
                    create_sql.push_str(&format!(" VALID UNTIL '{}'", valid_until));
                }
            }
            
            match sqlx::query(&create_sql).execute(&pool).await {
                Ok(_) => UserOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("User '{}' created successfully", request.username)),
                },
                Err(e) => UserOperationResult {
                    success: false,
                    error: Some(format!("Failed to create user: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => UserOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Drop user
#[tauri::command]
async fn drop_user(request: DropUserRequest) -> UserOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let drop_sql = format!("DROP ROLE \"{}\"", request.username);
            
            match sqlx::query(&drop_sql).execute(&pool).await {
                Ok(_) => UserOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("User '{}' dropped successfully", request.username)),
                },
                Err(e) => UserOperationResult {
                    success: false,
                    error: Some(format!("Failed to drop user: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => UserOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Alter user
#[tauri::command]
async fn alter_user(request: AlterUserRequest) -> UserOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut alter_sql = format!("ALTER ROLE \"{}\"", request.username);
            let mut clauses = Vec::new();
            
            if let Some(ref password) = request.new_password {
                if !password.is_empty() {
                    clauses.push(format!("PASSWORD '{}'", password));
                }
            }
            
            if let Some(is_superuser) = request.is_superuser {
                if is_superuser {
                    clauses.push("SUPERUSER".to_string());
                } else {
                    clauses.push("NOSUPERUSER".to_string());
                }
            }
            
            if let Some(can_create_db) = request.can_create_db {
                if can_create_db {
                    clauses.push("CREATEDB".to_string());
                } else {
                    clauses.push("NOCREATEDB".to_string());
                }
            }
            
            if let Some(can_create_role) = request.can_create_role {
                if can_create_role {
                    clauses.push("CREATEROLE".to_string());
                } else {
                    clauses.push("NOCREATEROLE".to_string());
                }
            }
            
            if let Some(can_login) = request.can_login {
                if can_login {
                    clauses.push("LOGIN".to_string());
                } else {
                    clauses.push("NOLOGIN".to_string());
                }
            }
            
            if let Some(ref valid_until) = request.valid_until {
                if valid_until.is_empty() {
                    clauses.push("VALID UNTIL 'infinity'".to_string());
                } else {
                    clauses.push(format!("VALID UNTIL '{}'", valid_until));
                }
            }
            
            if clauses.is_empty() {
                return UserOperationResult {
                    success: false,
                    error: Some("No changes specified".to_string()),
                    message: None,
                };
            }
            
            alter_sql.push_str(&format!(" WITH {}", clauses.join(" ")));
            
            match sqlx::query(&alter_sql).execute(&pool).await {
                Ok(_) => UserOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("User '{}' updated successfully", request.username)),
                },
                Err(e) => UserOperationResult {
                    success: false,
                    error: Some(format!("Failed to update user: {}", e)),
                    message: None,
                },
            }
        }
        Err(e) => UserOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Query Builder - Generate SQL query
#[tauri::command]
async fn query_builder(request: QueryBuilderRequest) -> ToolOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(_pool) => {
            let mut sql = String::new();
            
            // SELECT clause
            if request.columns.is_empty() {
                sql.push_str("SELECT *");
            } else {
                let columns_str = request.columns.iter()
                    .map(|col| format!("\"{}\"", col))
                    .collect::<Vec<_>>()
                    .join(", ");
                sql.push_str(&format!("SELECT {}", columns_str));
            }
            
            // FROM clause
            sql.push_str(&format!(" FROM \"{}\"", request.table_name));
            
            // WHERE clause
            if !request.conditions.is_empty() {
                sql.push_str(" WHERE ");
                let conditions_str = request.conditions.iter()
                    .map(|cond| {
                        let value = if cond.value.parse::<f64>().is_ok() || cond.value.parse::<i64>().is_ok() {
                            cond.value.clone()
                        } else {
                            format!("'{}'", cond.value.replace("'", "''"))
                        };
                        format!("\"{}\" {} {}", cond.column, cond.operator, value)
                    })
                    .collect::<Vec<_>>()
                    .join(" AND ");
                sql.push_str(&conditions_str);
            }
            
            // ORDER BY clause
            if !request.order_by.is_empty() {
                sql.push_str(" ORDER BY ");
                let order_str = request.order_by.iter()
                    .map(|col| format!("\"{}\"", col))
                    .collect::<Vec<_>>()
                    .join(", ");
                sql.push_str(&order_str);
            }
            
            // LIMIT clause
            if let Some(limit) = request.limit {
                sql.push_str(&format!(" LIMIT {}", limit));
            }
            
            sql.push(';');
            
            ToolOperationResult {
                success: true,
                error: None,
                message: Some("Query generated successfully".to_string()),
                data: Some(sql),
            }
        }
        Err(e) => ToolOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
            data: None,
        },
    }
}

// Data Generator - Generate sample data
#[tauri::command]
async fn data_generator(request: DataGeneratorRequest) -> ToolOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(_pool) => {
            let mut insert_statements = Vec::new();
            
            for i in 1..=request.row_count {
                let mut values = Vec::new();
                
                for col_data in &request.column_data {
                    let value = match col_data.generator_type.as_str() {
                        "random_string" => {
                            let length = col_data.max_value.as_ref()
                                .and_then(|v| v.parse::<usize>().ok())
                                .unwrap_or(10);
                            format!("'{}'", generate_random_string(length))
                        },
                        "random_number" => {
                            let min = col_data.min_value.as_ref()
                                .and_then(|v| v.parse::<i64>().ok())
                                .unwrap_or(1);
                            let max = col_data.max_value.as_ref()
                                .and_then(|v| v.parse::<i64>().ok())
                                .unwrap_or(100);
                            generate_random_number(min, max).to_string()
                        },
                        "random_email" => {
                            format!("'user{}@example.com'", i)
                        },
                        "random_date" => {
                            format!("'{}'", generate_random_date())
                        },
                        "sequence" => {
                            i.to_string()
                        },
                        "uuid" => {
                            format!("'{}'", generate_uuid())
                        },
                        _ => "NULL".to_string(),
                    };
                    values.push(value);
                }
                
                let insert_sql = format!(
                    "INSERT INTO \"{}\" ({}) VALUES ({});",
                    request.table_name,
                    request.column_data.iter()
                        .map(|col| format!("\"{}\"", col.column_name))
                        .collect::<Vec<_>>()
                        .join(", "),
                    values.join(", ")
                );
                
                insert_statements.push(insert_sql);
            }
            
            let sql_content = insert_statements.join("\n");
            
            ToolOperationResult {
                success: true,
                error: None,
                message: Some(format!("Generated {} INSERT statements", request.row_count)),
                data: Some(sql_content),
            }
        }
        Err(e) => ToolOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
            data: None,
        },
    }
}

// Schema Compare - Compare two schemas
#[tauri::command]
async fn schema_compare(request: SchemaCompareRequest) -> ToolOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut comparison = String::new();
            comparison.push_str(&format!("-- Schema Comparison: {} vs {}\n\n", request.source_schema, request.target_schema));
            
            // Compare tables
            let tables_query = format!(
                "SELECT 
                    COALESCE(s.table_name, t.table_name) as table_name,
                    CASE 
                        WHEN s.table_name IS NULL THEN 'Missing in source'
                        WHEN t.table_name IS NULL THEN 'Missing in target'
                        ELSE 'Present in both'
                    END as status
                FROM 
                    (SELECT table_name FROM information_schema.tables WHERE table_schema = '{}') s
                FULL OUTER JOIN 
                    (SELECT table_name FROM information_schema.tables WHERE table_schema = '{}') t
                ON s.table_name = t.table_name
                ORDER BY table_name",
                request.source_schema, request.target_schema
            );
            
            match sqlx::query(&tables_query).fetch_all(&pool).await {
                Ok(rows) => {
                    comparison.push_str("-- Tables Comparison\n");
                    for row in rows {
                        let table_name: String = row.get("table_name");
                        let status: String = row.get("status");
                        comparison.push_str(&format!("-- {}: {}\n", table_name, status));
                    }
                    comparison.push_str("\n");
                }
                Err(e) => {
                    return ToolOperationResult {
                        success: false,
                        error: Some(format!("Failed to compare tables: {}", e)),
                        message: None,
                        data: None,
                    };
                }
            }
            
            ToolOperationResult {
                success: true,
                error: None,
                message: Some("Schema comparison completed".to_string()),
                data: Some(comparison),
            }
        }
        Err(e) => ToolOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
            data: None,
        },
    }
}

// Helper functions for data generation
fn generate_random_string(length: usize) -> String {
    use std::collections::hash_map::DefaultHasher;
    use std::hash::{Hash, Hasher};
    use std::time::{SystemTime, UNIX_EPOCH};
    
    let mut hasher = DefaultHasher::new();
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos().hash(&mut hasher);
    let hash = hasher.finish();
    
    let chars: Vec<char> = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".chars().collect();
    let mut result = String::new();
    
    for i in 0..length {
        let idx = ((hash >> (i * 4)) & 0x3F) as usize % chars.len();
        result.push(chars[idx]);
    }
    
    result
}

fn generate_random_number(min: i64, max: i64) -> i64 {
    use std::collections::hash_map::DefaultHasher;
    use std::hash::{Hash, Hasher};
    use std::time::{SystemTime, UNIX_EPOCH};
    
    let mut hasher = DefaultHasher::new();
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos().hash(&mut hasher);
    let hash = hasher.finish();
    
    min + (hash as i64 % (max - min + 1))
}

fn generate_random_date() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs();
    let random_offset = (now % 365 * 24 * 60 * 60) as i64;
    let timestamp = now as i64 - random_offset;
    
    // Simple date formatting without chrono
    let days_since_epoch = timestamp / (24 * 60 * 60);
    let seconds_in_day = timestamp % (24 * 60 * 60);
    
    let year = 1970 + (days_since_epoch / 365);
    let day_of_year = days_since_epoch % 365;
    let month = (day_of_year / 30) + 1;
    let day = (day_of_year % 30) + 1;
    
    let hour = seconds_in_day / 3600;
    let minute = (seconds_in_day % 3600) / 60;
    let second = seconds_in_day % 60;
    
    format!("{:04}-{:02}-{:02} {:02}:{:02}:{:02}", year, month, day, hour, minute, second)
}

fn generate_uuid() -> String {
    use std::collections::hash_map::DefaultHasher;
    use std::hash::{Hash, Hasher};
    use std::time::{SystemTime, UNIX_EPOCH};
    
    let mut hasher = DefaultHasher::new();
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos().hash(&mut hasher);
    let hash = hasher.finish();
    
    format!("{:08x}-{:04x}-{:04x}-{:04x}-{:012x}", 
        (hash >> 32) as u32,
        (hash >> 16) as u16,
        hash as u16,
        (hash >> 48) as u16,
        hash as u64
    )
}

// Export database to SQL
#[tauri::command]
async fn export_database(request: ExportRequest) -> FileOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            let mut sql_content = String::new();
            
            // Add header
            sql_content.push_str("-- PostgreSQL database export\n");
            sql_content.push_str(&format!("-- Database: {}\n", request.database_name));
            sql_content.push_str(&format!("-- Generated: {}\n\n", Utc::now().format("%Y-%m-%d %H:%M:%S UTC")));
            
            if request.export_structure {
                // Export tables structure
                let tables_query = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name";
                
                match sqlx::query(tables_query).fetch_all(&pool).await {
                    Ok(tables) => {
                        for table_row in tables {
                            let table_name: String = table_row.get("table_name");
                            
                            // Get table structure
                            let create_table_query = format!(
                                "SELECT 
                                    'CREATE TABLE \"' || table_name || '\" (' || 
                                    string_agg(
                                        '\"' || column_name || '\" ' || 
                                        CASE 
                                            WHEN data_type = 'character varying' THEN 'VARCHAR(' || COALESCE(character_maximum_length::text, '') || ')'
                                            WHEN data_type = 'character' THEN 'CHAR(' || COALESCE(character_maximum_length::text, '') || ')'
                                            WHEN data_type = 'numeric' THEN 'NUMERIC(' || COALESCE(numeric_precision::text, '') || ',' || COALESCE(numeric_scale::text, '') || ')'
                                            ELSE UPPER(data_type)
                                        END ||
                                        CASE WHEN is_nullable = 'NO' THEN ' NOT NULL' ELSE '' END ||
                                        CASE WHEN column_default IS NOT NULL THEN ' DEFAULT ' || column_default ELSE '' END,
                                        ', '
                                    ) || ');' as create_statement
                                FROM information_schema.columns 
                                WHERE table_name = '{}' AND table_schema = 'public'
                                GROUP BY table_name",
                                table_name
                            );
                            
                            match sqlx::query(&create_table_query).fetch_one(&pool).await {
                                Ok(row) => {
                                    if let Ok(create_statement) = row.try_get::<String, _>("create_statement") {
                                        sql_content.push_str(&format!("{}\n\n", create_statement));
                                    }
                                }
                                Err(e) => {
                                    return FileOperationResult {
                                        success: false,
                                        error: Some(format!("Failed to get structure for table {}: {}", table_name, e)),
                                        message: None,
                                    };
                                }
                            }
                        }
                    }
                    Err(e) => {
                        return FileOperationResult {
                            success: false,
                            error: Some(format!("Failed to get tables: {}", e)),
                            message: None,
                        };
                    }
                }
            }
            
            if request.export_data {
                // Export data
                let tables_query = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name";
                
                match sqlx::query(tables_query).fetch_all(&pool).await {
                    Ok(tables) => {
                        for table_row in tables {
                            let table_name: String = table_row.get("table_name");
                            
                            // Get all data from table
                            let data_query = format!("SELECT * FROM \"{}\"", table_name);
                            
                            match sqlx::query(&data_query).fetch_all(&pool).await {
                                Ok(rows) => {
                                    if !rows.is_empty() {
                                        sql_content.push_str(&format!("-- Data for table: {}\n", table_name));
                                        
                                        for row in rows {
                                            let mut values = Vec::new();
                                            for (i, _column) in row.columns().into_iter().enumerate() {
                                                let value = match row.try_get::<String, _>(i) {
                                                    Ok(v) => format!("'{}'", v.replace("'", "''")),
                                                    Err(_) => "NULL".to_string(),
                                                };
                                                values.push(value);
                                            }
                                            
                                            sql_content.push_str(&format!(
                                                "INSERT INTO \"{}\" VALUES ({});\n",
                                                table_name,
                                                values.join(", ")
                                            ));
                                        }
                                        sql_content.push_str("\n");
                                    }
                                }
                                Err(e) => {
                                    return FileOperationResult {
                                        success: false,
                                        error: Some(format!("Failed to get data for table {}: {}", table_name, e)),
                                        message: None,
                                    };
                                }
                            }
                        }
                    }
                    Err(e) => {
                        return FileOperationResult {
                            success: false,
                            error: Some(format!("Failed to get tables for data export: {}", e)),
                            message: None,
                        };
                    }
                }
            }
            
            FileOperationResult {
                success: true,
                error: None,
                message: Some(sql_content),
            }
        }
        Err(e) => FileOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

// Import SQL from content
#[tauri::command]
async fn import_sql(request: ImportRequest) -> FileOperationResult {
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            // Split SQL content into individual statements
            let statements: Vec<&str> = request.sql_content
                .split(';')
                .map(|s| s.trim())
                .filter(|s| !s.is_empty() && !s.starts_with("--"))
                .collect();
            
            let mut executed_count = 0;
            let mut errors = Vec::new();
            
            for statement in statements {
                if statement.trim().is_empty() {
                    continue;
                }
                
                match sqlx::query(statement).execute(&pool).await {
                    Ok(_) => {
                        executed_count += 1;
                    }
                    Err(e) => {
                        errors.push(format!("Statement failed: {} - Error: {}", statement, e));
                    }
                }
            }
            
            if errors.is_empty() {
                FileOperationResult {
                    success: true,
                    error: None,
                    message: Some(format!("Successfully executed {} SQL statements", executed_count)),
                }
            } else {
                FileOperationResult {
                    success: false,
                    error: Some(errors.join("\n")),
                    message: Some(format!("Executed {} statements, {} failed", executed_count, errors.len())),
                }
            }
        }
        Err(e) => FileOperationResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            message: None,
        },
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            test_connection,
            execute_query,
            get_databases,
            get_tables,
            update_value,
            insert_row,
            delete_row,
            get_table_structure,
            get_table_info,
            get_users,
            get_extensions,
            get_procedures,
            export_database,
            import_sql,
            create_table,
            drop_table,
            add_column,
            drop_column,
            create_index,
            drop_index,
            get_table_columns,
            create_user,
            drop_user,
            alter_user,
            query_builder,
            data_generator,
            schema_compare,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
