// GIP · conexión con la base de datos (claves públicas, se pueden publicar)
window.GIP_SUPABASE_URL = 'https://tzykndverxmajhjaebbc.supabase.co';
window.GIP_SUPABASE_KEY = 'sb_publishable_313Deu_uBxEv0kiMZCNeGg_7ooDPtd7';
window.gipDB = window.supabase.createClient(window.GIP_SUPABASE_URL, window.GIP_SUPABASE_KEY);
window.GIP_ROLES = {
  admin_general: 'Administrador general', admin_pais: 'Administrador de país',
  gestor_zona: 'Gestor de zona SW', tecnico: 'Técnico SW',
  grupo_distribucion: 'Grupo de distribución', distribuidor: 'Distribuidor',
  comercial: 'Comercial distribución', grupo_talleres: 'Grupo de talleres',
  taller: 'Taller', pintor: 'Pintor', operario: 'Operario de taller (chapa o pintura)', gestor_red: 'Gestor de red'
};
