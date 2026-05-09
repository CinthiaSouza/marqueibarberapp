-- ═══════════════════════════════════════════════════════════════
-- Dados de exemplo para desenvolvimento local
-- NÃO rodar em produção
-- ═══════════════════════════════════════════════════════════════

-- Nota: insira um usuário manualmente pelo dashboard do Supabase local
-- e substitua os UUIDs abaixo pelos gerados.

-- Após criar um usuário, o trigger handle_new_user() já cria o profile.
-- Atualize o profile gerado para role 'owner':
-- update profiles set role = 'owner' where user_id = '<SEU_USER_ID>';

-- Exemplo de barbearia (substituir owner_id pelo id do profile criado):
-- insert into barbershops (slug, name, owner_id, city, color_palette, onboarding_step, onboarding_done_at)
-- values ('barbearia-estilo', 'Barbearia Estilo', '<PROFILE_ID>', 'São Paulo', 'classic', 8, now());
