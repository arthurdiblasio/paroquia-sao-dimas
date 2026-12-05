import "dotenv/config";
import { prisma } from "../lib/prisma";

const biographies = [
  {
    name: "Frei Francisco Duarte Júnior",
    birthDate: "1939-07-27",
    birthCity: "Vespasiano",
    birthState: "MG",
    startYear: 1970,
    endYear: 1973,
    achievements: `Implantação das primeiras pastorais e movimentos.

Mobilização dos moradores pela conquista do terreno para a construção do Salão São Dimas.

Realização de missas e sacramentos em terrenos vagos, na casa dos paroquianos e posteriormente na Escola Sesi e na Escola Estadual Dr. Aurino Morais.

Criação da comunidade Santo Antônio, no Bairro Mangueiras.`,
  },
  {
    name: "Frei Eduardo Metz",
    birthDate: "1939-10-22",
    birthCity: "Steenderen",
    birthState: "Holanda",
    deathDate: "2025-08-29",
    startYear: 1974,
    endYear: 1978,
    achievements: `Criação de novas pastorais.

Luta, junto com a irmã Lisieux e irmã Lucy, pela construção da Escola Estadual Domingas Maria de Almeida e da Escola Estadual Dr. Aurino Morais.

Movimento por transporte público do Bairro Vale do Jatobá até o centro de Belo Horizonte, por telefone público e pela implantação do ensino de 5ª a 8ª séries na Escola Estadual Dr. Aurino Morais.

Implantação do Mobral.`,
  },
  {
    name: "Frei Antônio do Prado",
    birthDate: "1938-04-07",
    birthCity: "Divinópolis",
    birthState: "MG",
    deathDate: "2006-10-20",
    startYear: 1979,
    endYear: 2004,
    achievements: `Criação de novas pastorais e movimentos.

Construção do Salão São Dimas.

Criação da Comunidade Sagrado Coração de Maria, que em 2024 teve o nome alterado para Comunidade Imaculado Coração de Maria.

Criação da Comunidade Santo Antônio, no Ernesto Nascimento, cujo nome foi alterado em 2000 para Comunidade Nossa Senhora Aparecida.

Implantação do Centro Pastoral ao lado da Escola Sesi.

Construção da Torre e da Igreja Matriz na Comunidade São Dimas.

Transferência da Secretaria Paroquial para a Torre.

Criação da Comunidade São Francisco e Santa Clara.

Criação da Comunidade São Judas Tadeu.

Criação das Jornadas Ecológicas.

Construção de igreja nas 18 comunidades que pertenceram à Paróquia São Dimas.

Criação da Festa Rancho São Dimas.

Desmembramento da Paróquia São Dimas e implantação das Paróquias Santa Clara e São Francisco e Maria Estrela da Evangelização.`,
  },
  {
    name: "Frei Berardo Kleuskens",
    birthDate: "1932-01-09",
    birthCity: "Leiden",
    birthState: "Holanda",
    deathDate: "2017-09-04",
    startYear: 2004,
    endYear: 2005,
    achievements: `Atuação como pároco interino, de abril de 2004 a fevereiro de 2005.

Deu sequência às atividades existentes nas comunidades.

Celebração de Casamento Comunitário.`,
  },
  {
    name: "Frei Renato Alves Rodrigues",
    birthDate: "1973-12-18",
    birthCity: "Viçosa",
    birthState: "MG",
    startYear: 2005,
    endYear: 2006,
    achievements: `Início de formações litúrgicas.

Abertura e expansão da Paróquia.

Ampliação das pastorais existentes, acolhendo novos membros.

Ampliação do Ministério de Ministros Extraordinários da Eucaristia de 11 para 75 ministros.

Criação das Missas de Cura e Libertação, com transmissão pela rádio comunitária.

Criação da Missa da Família.

Criação do Grupo Amigos de São Francisco.

Cursos de Teologia para Leigos com Frei Jacir.

Criação da missa dominical às 7h.

Criação da Comunidade Vila Antena.

Aquisição do terreno para construção da igreja da Comunidade São Francisco e Santa Clara.`,
  },
  {
    name: "Frei Flávio Vieira",
    birthDate: "1963-01-01",
    birthCity: "Gouveia",
    birthState: "MG",
    startYear: 2007,
    endYear: 2009,
    achievements: `Intensificação de Formações Pastorais.

Ampliação do número de Ministros da Palavra.

Reforma administrativa.

Criação da conta única com arrecadação de todas as comunidades.

Criação do livro de tombo.

Criação da Secretaria Paroquial.

Reestruturação e ampliação das pastorais existentes.

Reforma no Centro Pastoral.

Criação do CPC nas Comunidades Santo Antônio, Nossa Senhora Aparecida, Sagrado Coração de Maria, Santa Clara e São Francisco.

Criação da Pastoral do Batismo em cada comunidade.

Criação da Pastoral Social e do Grupo Fé e Política.

Mobilização da população pela preservação da Serra do Curral e contra a instalação de empresa de incineração de lixo hospitalar.

Criação da Pastoral Litúrgica com formação permanente de músicos e leitores.

Criação da Pastoral Familiar e dos Grupos de Reflexão.

Construção da Igreja da Comunidade Santa Clara e São Francisco na Vila Antena.

Luta por melhorias no transporte público do Vale do Jatobá.

Mobilização por moradias para os Sem Casa da região.

Implantação de Curso de Informática e de atendimento com Psicóloga e Nutricionista no Centro Pastoral.`,
  },
  {
    name: "Frei José Roberto Garcia Lima",
    birthDate: "1959-05-21",
    birthCity: "São João de Meriti",
    birthState: "RJ",
    startYear: 2010,
    endYear: 2012,
    achievements: `Formações Pastorais.

Construção dos almoxarifados.

Construção do presbitério externo na Comunidade São Dimas.

Construção da cantina na Comunidade São Dimas.

Construção da gruta de Nossa Senhora Aparecida no pátio da Comunidade São Dimas.

Casamento Comunitário.`,
  },
  {
    name: "Padre Eduardo Lopes",
    birthDate: "1957-06-29",
    birthCity: "Conselheiro Lafaiete",
    birthState: "MG",
    startYear: 2013,
    endYear: 2021,
    achievements: `Realização de Cursos Bíblicos e formações.

Reativação do ECC e do EJC.

Construção da sala anexa ao Salão São Dimas, de banheiros no salão e das barracas fixas.

Ampliação das missas durante a semana nas comunidades.

Elaboração e execução das comemorações do Jubileu de Ouro da Paróquia — 50 anos, em 2020.

Reforma na Igreja São Dimas, com instalação da manta na laje, impermeabilização das paredes e cobertura do estacionamento.

Reforma na Casa Paroquial.

Reforma na Comunidade Santo Antônio.

Promoção da participação de paroquianos em congressos fora de Belo Horizonte.

Realização de assembleias paroquiais, com duração de um turno.

Integração da Paróquia à Arquidiocese de Belo Horizonte.

Aquisição de aparelhagem de som para as Comunidades São Dimas, Nossa Senhora Aparecida e Santo Antônio.

Criação da Liturgia com as crianças na Comunidade São Dimas, uma vez ao mês.

Criação do Catecumenato.

Criação dos Grupos Terço dos Homens e Terço das Mulheres.

Criação do COMIPA (Conselho Missionário Paroquial).

Instalação do guarda-corpo na rampa de acesso ao presbitério na Comunidade São Dimas.

Implantação do Grupo de Coroinhas e Acólitos.

Reforma no Centro Pastoral.

Implantação do Núcleo de Acolhida e Articulação da Solidariedade Paroquial — NAASP.

Reestruturação da Pastoral da Saúde, da Pastoral Catequética e da Pastoral do Dízimo.

Criação da Pastoral da Comunicação — PASCOM.`,
  },
  {
    name: "Padre Sérgio Domingos Ferreira",
    birthDate: "1967-07-05",
    birthCity: "Belo Horizonte",
    birthState: "MG",
    startYear: 2021,
    endYear: 2022,
    achievements: `Deu sequência às atividades existentes na Paróquia que eram possíveis durante a pandemia.

Realização de eventos on-line como leilão, festa junina e festa na caixa.

Implantação das missas às 5h em todas as sextas-feiras da Quaresma na Comunidade São Dimas, com arrecadação de alimentos para doação.`,
  },
  {
    name: "Padre Thelis Luís Gonçalves",
    birthDate: "1989-05-20",
    birthCity: "Santa Luzia",
    birthState: "MG",
    startYear: 2022,
    endYear: null,
    isCurrent: true,
    achievements: `Formações pastorais e administrativas.

Reestruturação da Equipe de Contagem do Dízimo e das Ofertas.

Alteração do nome e reforma da Comunidade Imaculado Coração de Maria, passando a igreja para o segundo andar.

Estudo da fundação do solo das Comunidades Imaculado Coração de Maria e Nossa Senhora Aparecida.

Implantação da cantina na Comunidade Imaculado Coração de Maria no primeiro andar.

Construção do presbitério externo e da cantina na Comunidade Nossa Senhora Aparecida.

Implantação da cantina na Comunidade Santo Antônio.

Reforma na Casa Paroquial.

Aquisição das cadeiras de mármore para a Comunidade Santo Antônio.

Dedicação do altar e da igreja na Comunidade Santo Antônio.

Reforma ampla na Capelinha Nossa Senhora Aparecida, renomeando-a como Capela Santa Dulce dos Pobres e São Vicente de Paula, com dedicação do altar e da igreja.

Fortalecimento dos CPCs das comunidades.

Criação do CPC da Comunidade São Dimas.

Promoção da participação de paroquianos em congressos em outras cidades e Estados, como Contagem, Goiânia, Manaus e Aparecida.

Reforma no Centro Pastoral.

Reforma da escadaria da rua lateral na Comunidade São Dimas e instalação de iluminação e corrimão.

Implantação de missas ou celebrações nas comunidades aos finais de semana.

Aquisição de jogos de mesas, cadeiras de PVC e tendas.

Encerramento das atividades da Comunidade São Judas Tadeu, por decisão da comunidade.

Encerramento das atividades na Comunidade Santa Clara e São Francisco, por decisão da Justiça.

Realização de assembleias paroquiais, com duração de um ou dois dias, conforme a necessidade pastoral.

Criação do Memorial Frei Antônio do Prado, preservando a memória da Paróquia e do Vale do Jatobá.

Criação da Praça São Francisco de Assis e implantação da iluminação colorida da torre.

Aquisição de equipamentos para a PASCOM.

Reforma do vitral da Igreja Matriz, com instalação de nova estrutura metálica e nova pintura dos desenhos.

Instalação de painéis teológicos ao longo do muro na Comunidade São Dimas.

Aquisição de material litúrgico para todas as comunidades, como genuflexório, capa, véu umeral e ostensório.

Troca do gradeamento de proteção na Comunidade Nossa Senhora Aparecida.

Aquisição de novo equipamento de som para a Comunidade São Dimas.

Instalação de equipamento de som na Comunidade Imaculado Coração de Maria.

Criação da Equipe de Caixas.

Implantação de Circuito de Monitoramento por vídeo na Comunidade São Dimas.

Criação da Missa da Misericórdia na Comunidade Imaculado Coração de Maria.

Criação da Missa da Luz na Comunidade Santo Antônio.

Implantação do Dia Votivo em todas as comunidades.

Ampliação do Grupo de Ministros da Palavra e de Ministros Extraordinários da Eucaristia.

Implantação da devoção no primeiro sábado do mês na Comunidade Nossa Senhora Aparecida.

Criação do Adoratio.

Criação do Coral Infantojuvenil Santa Dulce.

Implantação da Missa das Crianças aos domingos na Comunidade São Dimas.

Criação da liturgia com as crianças na Comunidade Nossa Senhora Aparecida, uma vez ao mês.

Criação do EAC e do GAC.

Reestruturação litúrgica, com fortalecimento dos colegiados.

Reforma da Secretaria Paroquial.

Reestruturação de festas periódicas no Salão São Dimas e na Comunidade Nossa Senhora Aparecida, como Flash Dance, Festa à Fantasia, Noite do Hambúrguer e Noite da Pizza.

Implantação da Pastoral de Cultura, responsável por eventos culturais diversificados durante o ano.

Troca do som da Comunidade Santo Antônio.

Formações contínuas a toda a Paróquia.

Realização de assembleias comunitárias em 2026, pela primeira vez.`,
  },
];

async function main() {
  await prisma.$transaction(async (tx) => {
    for (const biography of biographies) {
      const { startYear, endYear, isCurrent = false, ...details } = biography;
      const values = {
        ...details,
        birthDate: new Date(`${details.birthDate}T00:00:00.000Z`),
        startDate: new Date(Date.UTC(startYear, 0, 1)),
        endDate: endYear ? new Date(Date.UTC(endYear, 11, 31)) : null,
        deathDate: details.deathDate
          ? new Date(`${details.deathDate}T00:00:00.000Z`)
          : null,
        termStartYear: startYear,
        termEndYear: endYear,
        isCurrent,
      };
      const existing = await tx.parishPriest.findFirst({
        where: { name: biography.name },
      });

      if (existing) {
        await tx.parishPriest.update({
          where: { id: existing.id },
          data: values,
        });
      } else {
        await tx.parishPriest.create({
          data: { ...values, photoUrl: null },
        });
      }
    }

    const existingPriests = await tx.parishPriest.findMany();
    for (const priest of existingPriests) {
      const termStartYear = priest.termStartYear ?? priest.startDate.getUTCFullYear();
      const termEndYear = priest.termEndYear ?? priest.endDate?.getUTCFullYear() ?? null;
      const isCurrent = priest.isCurrent;

      if (
        priest.termStartYear !== termStartYear ||
        priest.termEndYear !== termEndYear ||
        priest.isCurrent !== isCurrent
      ) {
        await tx.parishPriest.update({
          where: { id: priest.id },
          data: { termStartYear, termEndYear, isCurrent },
        });
      }
    }
  });

  const saved = await prisma.parishPriest.findMany({
    where: { name: { in: biographies.map(({ name }) => name) } },
    orderBy: { termStartYear: "asc" },
    select: {
      name: true,
      termStartYear: true,
      termEndYear: true,
      isCurrent: true,
      achievements: true,
    },
  });

  console.log(
    JSON.stringify(
      {
        imported: saved.length,
        records: saved.map(({ achievements, ...record }) => ({
          ...record,
          paragraphs: achievements?.split(/\n\s*\n/).filter(Boolean).length ?? 0,
        })),
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
