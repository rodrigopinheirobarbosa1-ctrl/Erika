// =====================================================================
//  DADOS PÚBLICOS DO SITE — para trocar contatos, edite SÓ este arquivo.
//  Campo vazio ('') = não aparece no site.
// =====================================================================

export const site = {
  nome: 'Érika Dias',
  nomeCompleto: 'Érika de Lima Dias',
  profissao: 'Psicóloga',
  // Registro no Conselho Regional de Psicologia (obrigatório em toda divulgação).
  crp: 'CRP 01/31768',
  // Domínio principal (os outros redirecionam para ele, configurado na Vercel).
  dominio: 'erikadiaspsi.com.br',
  // Endereço oficial, sempre com www (canonical, compartilhamento, sitemap).
  url: 'https://www.erikadiaspsi.com.br',
  // Imagem de compartilhamento (WhatsApp, Facebook...), 1200x630, com a foto e os textos do site.
  imagemCompartilhar: { caminho: '/img/og-image.jpg', largura: 1200, altura: 630 },
  cidade: 'Brasília/DF',

  // Endereço do consultório, usado nas mensagens de sessão presencial
  // (vazio = a mensagem diz só "no consultório").
  enderecoConsultorio: '',

  // Preencha quando tiver (deixe '' para esconder):
  whatsapp: '61999639910', // TEMPORÁRIO — trocar pelo número definitivo da Érika. ex.: '61999998888' (com DDD; aparece o botão do WhatsApp no site)
  mensagemWhatsapp: 'Olá, Érika! Vim pelo site e gostaria de agendar uma consulta.',
  instagram: 'erikadias.psiperinatal', // sem o @ (confirmado pelo usuário em 06/12/2026)
  email: '', // ex.: 'contato@erikadias.com.br'
}
