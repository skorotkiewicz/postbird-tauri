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
struct ConnectionTestResult {
    success: bool,
    error: Option<String>,
}


#[derive(Debug, Serialize, Deserialize)]
struct UniversalQueryRequest {
    connection_string: String,
    sql: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct UniversalQueryResult {
    success: bool,
    error: Option<String>,
    data: Option<Vec<HashMap<String, String>>>,
    row_count: Option<usize>,
    message: Option<String>,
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

#[derive(Debug, Serialize, Deserialize)]
struct DatabaseOperationRequest {
    connection_string: String,
    database_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct DatabaseOperationResult {
    success: bool,
    error: Option<String>,
    message: Option<String>,
}

// Universal SQL execution function
#[tauri::command]
async fn execute_sql(request: UniversalQueryRequest) -> UniversalQueryResult {
    println!("Executing SQL: {}", request.sql);
    
    match PgPool::connect(&request.connection_string).await {
        Ok(pool) => {
            // Check if it's a SELECT query (for data retrieval)
            let sql_upper = request.sql.trim().to_uppercase();
            let is_select = sql_upper.starts_with("SELECT") || 
                           sql_upper.starts_with("WITH") ||
                           sql_upper.starts_with("SHOW") ||
                           sql_upper.starts_with("DESCRIBE") ||
                           sql_upper.starts_with("EXPLAIN");
            
            if is_select {
                // For SELECT queries, return data
                match sqlx::query(&request.sql).fetch_all(&pool).await {
                    Ok(rows) => {
                        let mut data = Vec::new();
                        for row in rows {
                            let mut row_data = HashMap::new();
                            for (i, column) in row.columns().into_iter().enumerate() {
                                let value: String = row.try_get(i).unwrap_or_else(|_| "NULL".to_string());
                                row_data.insert(column.name().to_string(), value);
                            }
                            data.push(row_data);
                        }
                        
                        UniversalQueryResult {
                            success: true,
                            error: None,
                            data: Some(data.clone()),
                            row_count: Some(data.len()),
                            message: Some(format!("Query executed successfully. {} rows returned.", data.len())),
                        }
                    }
                    Err(e) => UniversalQueryResult {
                        success: false,
                        error: Some(format!("Query execution failed: {}", e)),
                        data: None,
                        row_count: None,
                        message: None,
                    }
                }
            } else {
                // For non-SELECT queries (INSERT, UPDATE, DELETE, DDL), just execute
                match sqlx::query(&request.sql).execute(&pool).await {
                    Ok(result) => {
                        let rows_affected = result.rows_affected();
                        UniversalQueryResult {
                            success: true,
                            error: None,
                            data: None,
                            row_count: Some(rows_affected as usize),
                            message: Some(format!("Query executed successfully. {} rows affected.", rows_affected)),
                        }
                    }
                    Err(e) => UniversalQueryResult {
                        success: false,
                        error: Some(format!("Query execution failed: {}", e)),
                        data: None,
                        row_count: None,
                        message: None,
                    }
                }
            }
        }
        Err(e) => UniversalQueryResult {
            success: false,
            error: Some(format!("Failed to connect to database: {}", e)),
            data: None,
            row_count: None,
            message: None,
        }
    }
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            test_connection,
            execute_sql,
            export_database,
            import_sql,
            query_builder,
            data_generator,
            schema_compare,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
