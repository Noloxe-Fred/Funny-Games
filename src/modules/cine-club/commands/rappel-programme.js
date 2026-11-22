const { SlashCommandBuilder } = require('discord.js');
const config = require('../../../config');
const withErrorHandling = require('../../../core/withErrorHandling');
const { requireAnyRole } = require('../../../core/permissions');
const { envoyerRappelHebdo } = require('../programme/rappel-hebdo');

// Envoi manuel du rappel hebdomadaire (habituellement le dimanche 18h).
// La date du dernier envoi automatique n'est pas touchée : le rappel du
// dimanche part normalement.
module.exports = {
  data: new SlashCommandBuilder()
    .setName('rappel-programme')
    .setDescription('Envoie maintenant dans la-discute le rappel du programme des Séances Ciné'),

  execute: withErrorHandling(async (interaction) => {
    const autorise = await requireAnyRole(interaction, [config.roles.adminId, config.roles.moderatorId], {
      label: 'un modérateur',
    });
    if (!autorise) return;

    if (!config.cineClub.channelDiscuteId) {
      return interaction.reply({
        content: "❌ CINE_CLUB_CHANNEL_DISCUTE_ID n'est pas configuré dans .env.",
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const seances = await envoyerRappelHebdo(interaction.client);

    if (seances === 0) {
      return interaction.editReply('ℹ️ Aucune séance à venir : aucun rappel envoyé.');
    }

    await interaction.editReply(
      `✅ Rappel envoyé dans <#${config.cineClub.channelDiscuteId}> ` +
        `(${seances} séance${seances > 1 ? 's' : ''}).`
    );
  }, 'SEANCES-CINE-RAPPEL'),
};
