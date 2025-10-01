use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use sqlx::{PgPool, Row, Column};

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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            test_connection,
            execute_query,
            get_databases,
            get_tables
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
