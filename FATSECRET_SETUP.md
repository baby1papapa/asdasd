# Configurazione FatSecret API

Questa guida spiega come configurare l'integrazione con l'API di FatSecret per la ricerca di alimenti.

## Prerequisiti

1. **Account FatSecret Developer**: Registrati su [FatSecret Platform](https://platform.fatsecret.com/api/)
2. **App Registrata**: Crea una nuova app su FatSecret Platform
3. **Chiavi API**: Ottieni Consumer Key e Consumer Secret dalla tua app

## Configurazione

### 1. Variabili d'Ambiente

Crea un file `.env` nella root del progetto con le seguenti variabili:

```env
# FatSecret API Configuration
EXPO_PUBLIC_FATSECRET_CONSUMER_KEY=your_consumer_key_here
EXPO_PUBLIC_FATSECRET_CONSUMER_SECRET=your_consumer_secret_here
```

### 2. Configurazione OAuth

Nel tuo account FatSecret Platform, configura:

- **Callback URL**: `igeaclaude://fatsecret/callback`
- **App Permissions**: Seleziona i permessi necessari per l'accesso ai dati nutrizionali

### 3. Configurazione App

Nel file `app.json`, assicurati di avere la configurazione per i deep links:

```json
{
  "expo": {
    "scheme": "igeaclaude",
    "plugins": [
      "expo-web-browser"
    ]
  }
}
```

## Utilizzo

### 1. Autenticazione

L'utente può connettersi a FatSecret tramite:
- **Settings > FatSecret API** nell'app
- Il processo di autorizzazione OAuth si aprirà nel browser
- Dopo l'autorizzazione, l'app potrà utilizzare il database di FatSecret

### 2. Ricerca Alimenti

Una volta autenticato, la ricerca di alimenti utilizzerà automaticamente:
- **FatSecret API** per tutti i risultati

### 3. Funzionalità

- **Ricerca avanzata**: Milioni di alimenti nel database FatSecret
- **Porzioni multiple**: Selezione tra diverse porzioni disponibili
- **Informazioni dettagliate**: Valori nutrizionali precisi
- **Autenticazione richiesta**: L'utente deve essere connesso a FatSecret per utilizzare la ricerca

## Struttura del Codice

### Servizi

- `src/services/trackingServices/fatSecretService.ts`: Gestione API FatSecret
- `src/services/trackingServices/nutritionService.ts`: Integrazione con il sistema esistente

### Screens

- `src/screens/settings/FatSecretAuthScreen.tsx`: Gestione autenticazione
- `src/screens/tracking-details/AddFoodScreen.tsx`: Ricerca e selezione alimenti

### Interfacce

```typescript
// Risultato di ricerca
interface FoodSearchResult {
  id: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  description?: string;
  servings?: FatSecretServing[];
}

// Porzione di FatSecret
interface FatSecretServing {
  serving_id: string;
  serving_description: string;
  calories: number;
  protein: number;
  carbohydrate: number;
  fat: number;
  // ... altri valori nutrizionali
}
```

## Gestione Errori

L'implementazione include:

1. **Autenticazione richiesta**: L'utente deve essere connesso a FatSecret per utilizzare la ricerca
2. **Gestione token**: Refresh automatico dei token scaduti
3. **Errori di rete**: Messaggi informativi per l'utente
4. **Logging**: Console logs per debugging

## Sicurezza

- **Token sicuri**: I token OAuth sono salvati in AsyncStorage
- **Refresh automatico**: I token vengono aggiornati automaticamente
- **Validazione**: Controlli di validità prima di ogni chiamata API

## Troubleshooting

### Problemi Comuni

1. **"Not authenticated with FatSecret"**
   - Verifica che l'utente sia connesso a FatSecret
   - Controlla le chiavi API nel file `.env`

2. **"Failed to search foods"**
   - Verifica la connessione internet
   - Controlla i log per errori specifici
   - Assicurati di essere autenticato con FatSecret

3. **"Authorization failed"**
   - Verifica le configurazioni OAuth su FatSecret Platform
   - Controlla il callback URL

### Debug

Per abilitare il debug, aggiungi nel codice:

```typescript
console.log('FatSecret auth status:', await isFatSecretAvailable());
console.log('Search results:', await searchFood('apple'));
```

## Note Importanti

- **Rate Limiting**: FatSecret ha limiti di chiamate API
- **Caching**: Considera l'implementazione di cache per migliorare le performance
- **Offline**: Il database locale funziona anche offline
- **Privacy**: I dati di ricerca non vengono salvati permanentemente

## Aggiornamenti Futuri

Possibili miglioramenti:

1. **Cache locale**: Salvare risultati di ricerca frequenti
2. **Ricerca avanzata**: Filtri per categoria, allergeni, etc.
3. **Codice a barre**: Integrazione con scanner per codici a barre
4. **Foto riconoscimento**: Riconoscimento automatico di alimenti tramite foto
5. **Sincronizzazione**: Sincronizzazione con account FatSecret dell'utente 