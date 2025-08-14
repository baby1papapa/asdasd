# UUID Error Debug Guide

## 🚨 Problema 1: "invalid input syntax for type uuid: '1' (o '3')"

### **Descrizione del Problema**

L'errore si verifica quando si tenta di passare un valore numerico (come "1" o "3") a un campo del database che si aspetta un UUID (identificatore unico alfanumerico).

**Esempio di UUID valido:** `550e8400-e29b-41d4-a716-446655440000`
**Esempio di valore problematico:** `"1"` o `"3"`

### **Cause Possibili**

1. **Inizializzazione errata**: Una variabile JavaScript/TypeScript che dovrebbe contenere l'UUID dell'utente è stata inizializzata con un valore numerico di default.

2. **Errore nella sessione**: Il problema può verificarsi durante il recupero del profilo iniziale o in una chiamata RPC subito dopo il login.

3. **Problema nel codice SQL**: Qualcosa nel codice SQL della funzione PostgreSQL sta manipolando o referenziando una variabile numerica in un contesto che si aspetta un UUID.

## 🚨 Problema 2: "PGRST116 - The result contains 0 rows, JSON object requested, multiple (or no) rows returned"

### **Descrizione del Problema**

L'errore PGRST116 si verifica quando si tenta di recuperare un profilo utente che non esiste nel database, tipicamente per utenti che accedono per la prima volta.

### **Cause Possibili**

1. **Utente nuovo**: L'utente si è appena registrato e non ha ancora un profilo nella tabella `profiles`.
2. **Profilo mancante**: Il profilo è stato eliminato o non è mai stato creato.
3. **Query con `.single()`**: La query si aspetta esattamente una riga ma ne trova zero.

## 🚨 Problema 3: "PGRST204 - Could not find the 'xyz' column of 'profiles' in the schema cache"

### **Descrizione del Problema**

L'errore PGRST204 si verifica quando il codice tenta di utilizzare una colonna che non esiste nella tabella `profiles` del database.

### **Cause Possibili**

1. **Disallineamento schema**: Il codice fa riferimento a colonne che non sono state create nel database.
2. **Colonne rimosse**: Le colonne sono state eliminate dal database ma il codice le utilizza ancora.
3. **Schema non aggiornato**: Lo schema del database non è stato sincronizzato con il codice.

## 🚨 Problema 4: "42501 - new row violates row-level security policy for table 'profiles'"

### **Descrizione del Problema**

L'errore 42501 si verifica quando l'operazione non rispetta le regole di sicurezza (RLS policies) definite per la tabella. La policy richiede che il `user_id` della riga sia esattamente uguale all'ID dell'utente attualmente loggato (`auth.uid()`).

### **Cause Possibili**

1. **Colonne mancanti**: Le colonne `id` e `user_id` non sono impostate correttamente con l'UUID dell'utente loggato.
2. **Valori null**: Le colonne `id` o `user_id` contengono valori `null`.
3. **ID sbagliato**: Le colonne contengono un ID diverso da quello dell'utente autenticato.
4. **Autenticazione mancante**: L'utente non è autenticato al momento dell'operazione.

## 🚨 Problema 5: "42P01 - relation 'public.user_supplements' does not exist"

### **Descrizione del Problema**

L'errore 42P01 si verifica quando il codice tenta di accedere a una tabella che non esiste nel database Supabase.

### **Cause Possibili**

1. **Nome tabella errato**: Il codice usa un nome di tabella sbagliato (es. `user_supplements` invece di `supplement_log`).
2. **Tabella non creata**: La tabella doveva essere creata ma non è stata ancora implementata.
3. **Schema non sincronizzato**: Il database non è stato aggiornato con le nuove tabelle.

## 🔧 **Soluzioni Implementate**

## 🔧 **1. Utility di Validazione UUID**

### **File:** `src/utils/uuidValidation.ts`

```typescript
// Funzione per ottenere l'ID utente in modo sicuro
export const getSafeUserId = (session: any): string | null => {
  if (!session?.user?.id) {
    console.error('❌ No user ID found in session');
    return null;
  }

  const userId = session.user.id;
  
  // Se l'ID è numerico o non è un UUID valido, logga l'errore
  if (typeof userId === 'number' || !isValidUUID(userId)) {
    console.error('❌ Invalid user ID detected:', {
      value: userId,
      type: typeof userId,
      isValidUUID: isValidUUID(userId),
      isNumeric: !isNaN(Number(userId)) && userId !== ''
    });
    return null;
  }

  return userId;
};
```

### **Funzionalità:**
- ✅ Validazione UUID robusta
- ✅ Rilevamento automatico di ID numerici
- ✅ Logging dettagliato per il debug
- ✅ Correzione automatica tramite `validateAndFixUserId()`

## 🔧 **2. Utility di Gestione Profili**

### **File:** `src/utils/profileUtils.ts`

```typescript
// Funzione per ottenere o creare un profilo con RLS compliance
export const getOrCreateProfile = async (userId: string) => {
  console.log('🔄 getOrCreateProfile: Getting or creating profile for user:', userId);
  
  if (!userId || !isValidUUID(userId)) {
    console.error('❌ getOrCreateProfile: Invalid user ID:', userId);
    return null;
  }
  
  try {
    // Verifica autenticazione per RLS
    const authResult = await checkUserAuthentication();
    if (!authResult.success) {
      console.error('❌ getOrCreateProfile: Authentication failed');
      return null;
    }
    
    // Verifica che l'userId corrisponda all'utente autenticato
    if (userId !== authResult.user.id) {
      console.error('❌ getOrCreateProfile: User ID mismatch for RLS');
      return null;
    }
    
    console.log('✅ getOrCreateProfile: RLS authentication verified');
    
    // Crea un nuovo profilo con solo le colonne esistenti e dati RLS corretti
    const newProfile = await createProfileObject(userId);
    
    const { data: createdProfile, error: createError } = await supabase
      .from('profiles')
      .insert(newProfile)
      .select()
      .single();
    
    if (createError) {
      if (createError.code === '42501') {
        console.error('❌ getOrCreateProfile: RLS POLICY VIOLATION!');
        console.error('❌ Check that user_id matches the authenticated user');
      }
      return null;
    }
    
    console.log('✅ getOrCreateProfile: New profile created successfully with RLS compliance');
    return createdProfile;
  } catch (error) {
    console.error('❌ getOrCreateProfile: Unexpected error:', error);
    return null;
  }
};
```

### **Funzionalità:**
- ✅ Logica "get or create" per gestire profili mancanti
- ✅ Gestione automatica dell'errore PGRST116
- ✅ Creazione automatica di profili per nuovi utenti
- ✅ Validazione UUID prima di ogni operazione
- ✅ **Gestione dinamica delle colonne** per evitare errori PGRST204
- ✅ **Compliance RLS** per evitare errori 42501

## 🔧 **3. Utility di Diagnostica Schema**

### **File:** `src/utils/schemaDiagnostics.ts`

```typescript
// Funzione per diagnosticare problemi di schema
export const diagnoseSchemaIssues = async () => {
  console.log('🔍 === DIAGNOSING SCHEMA ISSUES ===');
  
  try {
    // 1. Ottieni lo schema attuale
    const schema = await getProfilesSchema();
    
    if (!schema.success) {
      return { success: false, error: 'Failed to get schema' };
    }
    
    console.log('📊 Current schema:', schema);
    
    // 2. Definisci le colonne che il codice si aspetta
    const expectedColumns = [
      'id', 'user_id', 'username', 'survey_completed_at',
      'calories_goal', 'weight', 'height', 'gender', 'birth_date',
      'goals', 'created_at', 'updated_at'
    ];
    
    // 3. Trova le colonne mancanti
    const missingColumns = expectedColumns.filter(col => 
      !schema.existingColumns.includes(col)
    );
    
    console.log('❌ Missing columns:', missingColumns);
    
    return {
      success: true,
      currentSchema: schema,
      expectedColumns,
      missingColumns
    };
  } catch (error) {
    console.error('❌ Schema diagnosis error:', error);
    return { success: false, error: error.message };
  }
};
```

### **Funzionalità:**
- ✅ **Rilevamento automatico** delle colonne esistenti nel database
- ✅ **Identificazione delle colonne mancanti** che causano errori PGRST204
- ✅ **Generazione di query SQL** per aggiungere le colonne mancanti
- ✅ **Test di compatibilità** del codice con lo schema attuale

## 🔧 **4. Utility di Diagnostica RLS**

### **File:** `src/utils/rlsDiagnostics.ts`

```typescript
// Funzione per testare le RLS policies
export const testRLSPolicies = async () => {
  console.log('🛡️ === TESTING RLS POLICIES ===');
  
  try {
    // 1. Verifica autenticazione
    const authResult = await checkUserAuthentication();
    if (!authResult.success) {
      return { success: false, error: 'Authentication failed' };
    }
    
    const userId = authResult.user.id;
    console.log('👤 Testing RLS with user ID:', userId);
    
    // 2. Test inserimento profilo con RLS
    const testProfile = {
      id: userId,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('profiles')
      .insert(testProfile)
      .select()
      .single();
    
    if (insertError) {
      if (insertError.code === '42501') {
        console.error('❌ RLS POLICY VIOLATION DETECTED!');
        return {
          success: false,
          error: 'RLS policy violation',
          details: {
            code: insertError.code,
            message: insertError.message,
            user_id: userId,
            test_data: testProfile
          }
        };
      }
      return { success: false, error: insertError.message };
    }
    
    console.log('✅ Profile insert successful with RLS');
    return { success: true, insertTest: insertData };
    
  } catch (error) {
    console.error('❌ RLS policy test error:', error);
    return { success: false, error: error.message };
  }
};
```

### **Funzionalità:**
- ✅ **Verifica autenticazione** per compliance RLS
- ✅ **Test RLS policies** per identificare violazioni
- ✅ **Diagnostica problemi RLS** con scenari multipli
- ✅ **Generazione dati RLS-compliant** per operazioni sicure

## 🔧 **5. Utility di Diagnostica Tabelle**

### **File:** `src/utils/tableDiagnostics.ts`

```typescript
// Funzione per diagnosticare problemi di tabelle mancanti
export const diagnoseMissingTables = async () => {
  console.log('🔍 === DIAGNOSING MISSING TABLES ===');
  
  try {
    // Lista delle tabelle che il codice potrebbe utilizzare
    const expectedTables = [
      'profiles',
      'daily_entries',
      'water_log',
      'nutrition_log',
      'workout_log',
      'supplement_log',
      'user_supplements',
      'goals',
      'measurements'
    ];
    
    const results = [];
    
    for (const tableName of expectedTables) {
      console.log(`🔄 Checking table: ${tableName}`);
      const result = await checkTableExists(tableName);
      
      results.push({
        tableName,
        ...result
      });
    }
    
    // Analizza i risultati
    const existingTables = results.filter(r => r.exists);
    const missingTables = results.filter(r => !r.exists);
    
    console.log('📊 Table Analysis Results:');
    console.log('- Total tables checked:', results.length);
    console.log('- Existing tables:', existingTables.length);
    console.log('- Missing tables:', missingTables.length);
    
    if (missingTables.length > 0) {
      console.log('❌ Missing tables:', missingTables.map(t => t.tableName));
    }
    
    return {
      success: true,
      results: results,
      summary: {
        total: results.length,
        existing: existingTables.length,
        missing: missingTables.length,
        missingTables: missingTables.map(t => t.tableName)
      }
    };
  } catch (error) {
    console.error('❌ Missing tables diagnosis error:', error);
    return { success: false, error: error.message };
  }
};
```

### **Funzionalità:**
- ✅ **Rilevamento automatico** delle tabelle esistenti nel database
- ✅ **Identificazione delle tabelle mancanti** che causano errori 42P01
- ✅ **Generazione di script SQL** per creare le tabelle mancanti
- ✅ **Test di accesso** alle tabelle esistenti

## 🔧 **6. Context Aggiornati**

### **AuthContext** (`src/contexts/AuthContext.tsx`)
- Utilizza `getSafeUserId()` per validazione sicura
- Implementa correzione automatica con `validateAndFixUserId()`
- Logging dettagliato per identificare il problema

### **DailyDataContext** (`src/contexts/DailyDataContext.tsx`)
- Validazione UUID prima di ogni chiamata RPC
- Gestione automatica degli errori UUID
- Retry automatico con ID corretto

## 🔧 **7. UserService Aggiornato**

### **File:** `src/services/trackingServices/userService.ts`

```typescript
export const updateProfile = async (userId: string, updates: object) => {
  console.log('🔍 updateProfile called with userId:', userId);
  console.log('🔍 updateProfile updates:', updates);
  
  // Validazione UUID
  if (!userId || typeof userId !== 'string') {
    console.error('❌ updateProfile: Invalid user ID type:', typeof userId, 'value:', userId);
    throw new Error('Invalid user ID');
  }
  
  if (!isValidUUID(userId)) {
    console.error('❌ updateProfile: Invalid UUID format:', userId);
    throw new Error('Invalid UUID format');
  }
  
  console.log('✅ updateProfile: User ID is valid UUID:', userId);
  
  try {
    // Verifica che l'utente sia autenticato prima di aggiornare il profilo
    await verifyAuthenticationAndRLS(userId);
    
    // Usa la nuova funzione updateProfileSafely che gestisce automaticamente le colonne esistenti
    console.log('🔄 updateProfile: Using updateProfileSafely...');
    const updatedProfile = await updateProfileSafely(userId, updates);
    
    if (!updatedProfile) {
      throw new Error('Failed to update profile');
    }
    
    console.log('✅ updateProfile: Profile updated successfully');
    return updatedProfile;
    
  } catch (error) {
    console.error('❌ updateProfile: Error updating profile:', error);
    throw error;
  }
};
```

## 🔧 **8. Debug Tools**

### **File:** `src/utils/debugTools.ts`

#### **Funzioni Disponibili:**

1. **`diagnoseUUIDIssue()`** - Diagnostica completa del problema UUID
2. **`testAutoFix()`** - Testa la correzione automatica
3. **`checkAuthState()`** - Verifica lo stato dell'autenticazione
4. **`runFullDebug()`** - Esegue tutti i test di debug

### **File:** `src/utils/testProfileCreation.ts`

#### **Funzioni Disponibili:**

1. **`testProfileCreation()`** - Testa la creazione del profilo
2. **`testPGRST116Handling()`** - Testa la gestione dell'errore PGRST116
3. **`testCompleteProfileManagement()`** - Test completo della gestione profili
4. **`testProfileCreationPerformance()`** - Test delle performance

### **File:** `src/utils/schemaDiagnostics.ts`

#### **Funzioni Disponibili:**

1. **`getProfilesSchema()`** - Ottiene lo schema attuale della tabella profiles
2. **`diagnoseSchemaIssues()`** - Diagnostica problemi di schema
3. **`testCodeCompatibility()`** - Testa la compatibilità del codice
4. **`generateSchemaFixQueries()`** - Genera query SQL per correggere lo schema

### **File:** `src/utils/rlsDiagnostics.ts`

#### **Funzioni Disponibili:**

1. **`testRLSPolicies()`** - Testa le RLS policies
2. **`diagnoseRLSIssues()`** - Diagnostica problemi RLS
3. **`checkRLSConfiguration()`** - Verifica la configurazione RLS
4. **`generateCorrectRLSData()`** - Genera dati RLS-compliant

### **File:** `src/utils/tableDiagnostics.ts`

#### **Funzioni Disponibili:**

1. **`diagnoseMissingTables()`** - Diagnostica tabelle mancanti
2. **`diagnoseTableErrors()`** - Diagnostica errori di tabelle
3. **`testTableAccess()`** - Testa l'accesso a una tabella specifica
4. **`generateTableCreationScripts()`** - Genera script SQL per creare tabelle

### **Debug Screen** (`src/screens/debug/DebugScreen.tsx`)
- Interfaccia grafica per eseguire i test di debug
- Visualizzazione dei risultati in tempo reale
- Informazioni dettagliate sulla sessione
- Test separati per UUID, creazione profili, schema, RLS e tabelle

## 🚀 **Come Usare i Debug Tools**

### **1. Aggiungi il Debug Screen alla Navigation**

```typescript
// In AppNavigator.tsx o dove gestisci la navigazione
import DebugScreen from '../screens/debug/DebugScreen';

// Aggiungi la route
<Stack.Screen name="Debug" component={DebugScreen} />
```

### **2. Esegui i Test di Debug**

```typescript
import { runFullDebug, diagnoseUUIDIssue } from '../utils/debugTools';
import { testCompleteProfileManagement } from '../utils/testProfileCreation';
import { diagnoseSchemaIssues } from '../utils/schemaDiagnostics';
import { testRLSPolicies } from '../utils/rlsDiagnostics';
import { diagnoseMissingTables } from '../utils/tableDiagnostics';

// Esegui debug completo
const results = await runFullDebug();
console.log('Debug results:', results);

// Test gestione profili
const profileResults = await testCompleteProfileManagement();
console.log('Profile management results:', profileResults);

// Diagnostica schema
const schemaResults = await diagnoseSchemaIssues();
if (schemaResults.missingColumns.length > 0) {
  console.error('Colonne mancanti:', schemaResults.missingColumns);
}

// Test RLS policies
const rlsResults = await testRLSPolicies();
if (!rlsResults.success) {
  console.error('RLS policy violation detected');
}

// Diagnostica tabelle mancanti
const tableResults = await diagnoseMissingTables();
if (tableResults.summary.missing > 0) {
  console.error('Tabelle mancanti:', tableResults.summary.missingTables);
}

// Diagnostica specifica del problema UUID
const diagnosis = await diagnoseUUIDIssue();
if (diagnosis.problem === 'numeric_user_id') {
  console.error('Problema rilevato: ID utente numerico!');
}
```

### **3. Monitora i Log**

I log dettagliati ti aiuteranno a identificare:
- Dove si verifica il problema
- Quale valore viene passato invece dell'UUID
- Se la correzione automatica funziona
- Se la creazione del profilo funziona
- **Quali colonne mancano nel database**
- **Se ci sono violazioni delle RLS policies**
- **Quali tabelle mancano nel database**

## 🔍 **Identificazione del Problema**

### **Sintomi UUID:**
1. Errore: `"invalid input syntax for type uuid: '1'"`
2. Errore: `"invalid input syntax for type uuid: '3'"`
3. Chiamate RPC che falliscono subito dopo il login

### **Sintomi PGRST116:**
1. Errore: `"PGRST116 - The result contains 0 rows"`
2. Errore: `"JSON object requested, multiple (or no) rows returned"`
3. Problemi con utenti che accedono per la prima volta

### **Sintomi PGRST204:**
1. Errore: `"PGRST204 - Could not find the 'xyz' column of 'profiles'"`
2. Errore: `"in the schema cache"`
3. Problemi durante l'inserimento o aggiornamento di profili

### **Sintomi RLS (42501):**
1. Errore: `"42501 - new row violates row-level security policy"`
2. Errore: `"for table 'profiles'"`
3. Problemi durante l'inserimento o aggiornamento con RLS attivo

### **Sintomi Tabelle Mancanti (42P01):**
1. Errore: `"42P01 - relation 'public.user_supplements' does not exist"`
2. Errore: `"relation does not exist"`
3. Problemi durante il caricamento di dati da tabelle specifiche

### **Log da Monitorare:**
```javascript
// Cerca questi log per identificare il problema
console.log('👤 User ID:', session.user.id);
console.log('👤 User ID type:', typeof session.user.id);
console.log('🔍 Is user ID numeric:', isNumeric);
console.log('🔄 getOrCreateProfile: Getting or creating profile...');
console.log('✅ getOrCreateProfile: New profile created successfully');
console.log('🔍 Created profile object with columns:', Object.keys(baseProfile));
console.log('⚠️ updateProfileSafely: Skipping column '${key}' as it doesn't exist in database');
console.log('✅ getOrCreateProfile: RLS authentication verified');
console.log('❌ getOrCreateProfile: RLS POLICY VIOLATION!');
console.log('🔍 RLS verification - id:', baseProfile.id, 'user_id:', baseProfile.user_id);
console.log('❌ Table '${tableName}' does not exist or is not accessible');
console.log('📊 Missing tables:', missingTables.map(t => t.tableName));
```

## 🛠️ **Correzione Automatica**

Il sistema implementa una correzione automatica che:

### **Per UUID:**
1. **Rileva** ID utente non validi
2. **Tenta** di ottenere l'ID corretto tramite `supabase.auth.getUser()`
3. **Valida** che il nuovo ID sia un UUID valido
4. **Riprova** le operazioni con l'ID corretto

### **Per PGRST116:**
1. **Rileva** l'errore PGRST116 (nessuna riga trovata)
2. **Crea** automaticamente un nuovo profilo per l'utente
3. **Verifica** che il profilo sia stato creato correttamente
4. **Ritorna** il profilo appena creato

### **Per PGRST204:**
1. **Rileva** automaticamente le colonne esistenti nel database
2. **Filtra** gli aggiornamenti per includere solo colonne esistenti
3. **Logga** le colonne mancanti per il debug
4. **Genera** query SQL per aggiungere le colonne mancanti

### **Per RLS (42501):**
1. **Verifica** l'autenticazione dell'utente
2. **Controlla** che `user_id` corrisponda all'utente autenticato
3. **Genera** dati RLS-compliant con `id` e `user_id` corretti
4. **Testa** le RLS policies prima delle operazioni

### **Per Tabelle Mancanti (42P01):**
1. **Rileva** automaticamente le tabelle esistenti nel database
2. **Identifica** le tabelle mancanti che causano errori 42P01
3. **Genera** script SQL per creare le tabelle mancanti
4. **Testa** l'accesso alle tabelle esistenti

## 📋 **Checklist di Verifica**

### **Lato Client:**
- [ ] Tutte le variabili che contengono ID utente sono tipizzate come `string`
- [ ] `session.user.id` viene sempre validato prima dell'uso
- [ ] I log mostrano UUID validi invece di valori numerici
- [ ] Le chiamate RPC utilizzano `getSafeUserId()`
- [ ] La funzione `getProfile()` utilizza `getOrCreateProfile()`
- [ ] La funzione `updateProfile()` utilizza `updateProfileSafely()`
- [ ] **Tutte le operazioni verificano l'autenticazione per RLS**
- [ ] **I dati includono sempre `id` e `user_id` corretti**
- [ ] **Tutte le tabelle utilizzate dal codice esistono nel database**

### **Lato Database:**
- [ ] I campi UUID nel database sono definiti correttamente
- [ ] Le funzioni RPC accettano parametri UUID
- [ ] Le RLS policies funzionano con UUID validi
- [ ] La tabella `profiles` ha le colonne corrette (`id`, `user_id`, etc.)
- [ ] **Tutte le colonne utilizzate dal codice esistono nel database**
- [ ] **Le RLS policies sono configurate correttamente**
- [ ] **Tutte le tabelle necessarie sono state create**

## 🚨 **Se il Problema Persiste**

### **1. Verifica la Configurazione Supabase**
```sql
-- Verifica che i campi UUID siano definiti correttamente
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name LIKE '%id%';

-- Verifica che la tabella profiles esista
SELECT * FROM information_schema.tables 
WHERE table_name = 'profiles';

-- Verifica tutte le colonne della tabella profiles
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles'
ORDER BY ordinal_position;

-- Verifica le RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'profiles';

-- Verifica tutte le tabelle esistenti
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

### **2. Controlla le Funzioni RPC**
```sql
-- Verifica la definizione della funzione get_daily_summary
SELECT pg_get_functiondef(oid) 
FROM pg_proc 
WHERE proname = 'get_daily_summary';
```

### **3. Test Manuale**
```typescript
// Test manuale con UUID valido
const testUUID = "550e8400-e29b-41d4-a716-446655440000";
const { data, error } = await supabase.rpc('get_daily_summary', { 
  p_user_id: testUUID, 
  p_date: '2024-01-01' 
});

// Test creazione profilo
const profile = await getOrCreateProfile(testUUID);
console.log('Profile created:', profile);

// Test diagnostica schema
const schema = await diagnoseSchemaIssues();
console.log('Schema issues:', schema);

// Test RLS policies
const rlsTest = await testRLSPolicies();
console.log('RLS test results:', rlsTest);

// Test tabelle mancanti
const tableTest = await diagnoseMissingTables();
console.log('Table test results:', tableTest);
```

## 📞 **Supporto**

Se il problema persiste dopo aver implementato queste soluzioni:

1. **Esegui** il debug completo con `runFullDebug()`
2. **Esegui** i test di gestione profili con `testCompleteProfileManagement()`
3. **Esegui** la diagnostica schema con `diagnoseSchemaIssues()`
4. **Esegui** i test RLS con `testRLSPolicies()`
5. **Esegui** la diagnostica tabelle con `diagnoseMissingTables()`
6. **Controlla** i log per identificare il punto esatto del problema
7. **Verifica** che l'utente abbia un UUID valido nel database Supabase
8. **Testa** manualmente con un UUID valido per isolare il problema

---

**Nota:** Questo sistema di debug è progettato per essere temporaneo. Una volta risolto il problema alla radice, puoi rimuovere i log di debug e mantenere solo la validazione UUID, la logica "get or create", la gestione dinamica delle colonne, la compliance RLS e la gestione delle tabelle essenziali. 