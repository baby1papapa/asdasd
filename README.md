# IGEA - App di Tracking Salute e Benessere

IGEA è un'applicazione React Native/Expo per il tracking completo di salute, nutrizione, allenamento e benessere.

## 🚀 Funzionalità Principali

### 📊 Tracking Completo
- **Nutrizione**: Logging alimenti con database FatSecret integrato
- **Allenamento**: Registrazione workout e attività fisica
- **Acqua**: Monitoraggio consumo idrico giornaliero
- **Abitudini**: Tracking abitudini positive
- **Umore**: Monitoraggio stato emotivo
- **Integratori**: Gestione supplementi e vitamine

### 🔍 Ricerca Alimenti Avanzata
- **FatSecret API**: Database con milioni di alimenti
- **Porzioni Multiple**: Selezione tra diverse porzioni disponibili
- **Fallback Automatico**: Database locale se FatSecret non disponibile
- **Informazioni Dettagliate**: Valori nutrizionali precisi

### 📈 Analytics e Grafici
- **Trend Storici**: Grafici per calorie, macronutrienti, allenamenti
- **Dashboard Personalizzata**: Vista d'insieme giornaliera
- **Obiettivi**: Tracking progressi verso obiettivi personali

## 🛠️ Tecnologie

- **Frontend**: React Native, Expo
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **API**: FatSecret API per database alimenti
- **Charts**: React Native Chart Kit
- **UI**: Linear Gradients, Custom Components

## 📦 Installazione

### Prerequisiti
- Node.js (v18+)
- npm o yarn
- Expo CLI
- Account Supabase
- Account FatSecret Developer (opzionale)

### Setup

1. **Clona il repository**
   ```bash
   git clone <repository-url>
   cd IGEA_claude
   ```

2. **Installa le dipendenze**
   ```bash
   npm install
   ```

3. **Configura le variabili d'ambiente**
   
   Crea un file `.env` nella root del progetto:
   ```env
   # Supabase Configuration
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   
   # FatSecret API Configuration (opzionale)
   EXPO_PUBLIC_FATSECRET_CONSUMER_KEY=your_fatsecret_consumer_key_here
   EXPO_PUBLIC_FATSECRET_CONSUMER_SECRET=your_fatsecret_consumer_secret_here
   ```

4. **Avvia l'applicazione**
   ```bash
   npx expo start
   ```

## 🔧 Configurazione FatSecret (Opzionale)

Per utilizzare il database avanzato di alimenti di FatSecret:

1. **Registrati su FatSecret Platform**: [FatSecret Platform](https://platform.fatsecret.com/api/)
2. **Crea una nuova app** e ottieni Consumer Key e Secret
3. **Configura il callback URL**: `igeaclaude://fatsecret/callback`
4. **Aggiungi le chiavi** al file `.env`
5. **Connetti l'account** tramite Settings > FatSecret API nell'app

Vedi [FATSECRET_SETUP.md](./FATSECRET_SETUP.md) per dettagli completi.

## 🧪 Testing

### Test FatSecret Integration

Per testare l'integrazione con FatSecret:

```typescript
// Nel tuo codice React Native
import { testFatSecretConfig, verifyFatSecretKeys } from './src/utils/testFatSecretConfig';
import { runAllTests } from './src/utils/fatSecretTest';

// Test configurazione
await testFatSecretConfig();

// Verifica chiavi
verifyFatSecretKeys();

// Test completo
await runAllTests();
```

### Test Manuale

1. **Avvia l'app**: `npx expo start`
2. **Vai su Settings > FatSecret API**
3. **Clicca "Connetti FatSecret"**
4. **Completa l'autorizzazione OAuth**
5. **Testa la ricerca alimenti**

## 📱 Struttura del Progetto

```
src/
├── api/                    # Configurazione API
├── components/             # Componenti riutilizzabili
├── contexts/              # React Contexts
├── hooks/                 # Custom Hooks
├── navigation/            # Configurazione navigazione
├── screens/               # Schermate dell'app
│   ├── main/             # Schermate principali
│   ├── settings/         # Impostazioni
│   └── tracking-details/ # Dettagli tracking
├── services/             # Servizi business logic
│   └── trackingServices/ # Servizi di tracking
└── utils/                # Utility e helper
```

## 🔐 Sicurezza

- **Autenticazione**: Supabase Auth con JWT
- **RLS**: Row Level Security su tutte le tabelle
- **Token Sicuri**: OAuth tokens salvati in AsyncStorage
- **Validazione**: Controlli di input e sanitizzazione

## 🚀 Deployment

### Expo Build
```bash
# Build per Android
npx expo build:android

# Build per iOS
npx expo build:ios
```

### EAS Build (Raccomandato)
```bash
# Installa EAS CLI
npm install -g @expo/eas-cli

# Configura EAS
eas build:configure

# Build
eas build --platform all
```

## 📊 Database Schema

L'app utilizza Supabase con le seguenti tabelle principali:

- `profiles`: Profili utente
- `daily_entries`: Entrate giornaliere
- `nutrition_log`: Log alimenti
- `workout_log`: Log allenamenti
- `water_log`: Log consumo acqua
- `habit_log`: Log abitudini
- `mood_log`: Log umore
- `supplement_log`: Log integratori

## 🤝 Contribuire

1. Fork il repository
2. Crea un branch per la feature (`git checkout -b feature/AmazingFeature`)
3. Commit le modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 📄 Licenza

Questo progetto è sotto licenza MIT. Vedi il file `LICENSE` per dettagli.

## 🆘 Supporto

Per supporto o domande:
- Apri una issue su GitHub
- Contatta il team di sviluppo
- Consulta la documentazione in `FATSECRET_SETUP.md`

## 🔄 Roadmap

- [ ] Scanner codice a barre per alimenti
- [ ] Riconoscimento foto alimenti
- [ ] Sincronizzazione con dispositivi fitness
- [ ] Notifiche intelligenti
- [ ] Export dati in PDF
- [ ] Integrazione con altre API nutrizionali
"# igea" 
"# igea" 
