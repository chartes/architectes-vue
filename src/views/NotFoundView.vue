<template>
  <h1>Page introuvable</h1>
  <p>
    L’adresse demandée ne correspond à aucune page du répertoire.
  </p>
  <ul>
    <li><router-link :to="{ name: 'directory' }">Répertoire — les notices, à parcourir ou à chercher</router-link></li>
    <li><router-link :to="{ name: 'buildings' }">Index des édifices</router-link></li>
    <li><router-link :to="{ name: 'places' }">Index de lieux</router-link></li>
    <li><router-link :to="{ name: 'home' }">Présentation</router-link></li>
    <li><router-link :to="{ name: 'bibliography' }">Bibliographie</router-link></li>
  </ul>
</template>
