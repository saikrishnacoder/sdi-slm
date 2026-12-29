// Directed links join quantities with compatible meanings and units.
export const projectLinks:Record<string,Array<[string,string]>>={
 'annual-energy':[['epi','annual'],['eui','annual'],['operational-carbon','annual'],['net-zero-energy','annual']],
 'pv-generation':[['net-zero-energy','generation']],
 'assembly-r':[['wall-u','resistance'],['roof-u','resistance'],['floor-u','resistance']],
 'wall-u':[['conduction','u']], 'roof-u':[['conduction','u']], 'floor-u':[['conduction','u']],
 'sensible-load':[['total-cooling-load','sensible']], 'latent-load':[['total-cooling-load','latent']],
 'total-cooling-load':[['cooling-tons','capacity']],
 'emergency-water':[['water-autonomy','critical']],
};
