import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { GlassCard } from '../../../components/GlassCard';

export const TribeJoinedScreen = () => {
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Image 
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9vPlVMACE19Z1d2Vkkxpj_1z9KbtPdlr6GtuhvfPXQzz58wa08ahfVBB8CcXn0sCkn9embeFtFD67wFoboyndcJRZGUyfmHxEEZg6IR9lzF2ZqpYT_PW6vCKd2pV3NuLNpQthQD6-8KW2RYY-5ed0yVGK2j0muD9vi_5TTzFRTXX20i2Lg2DrLE89LSq-kVcFBhKnzdKCGgWO5Z1BBmdbahttNUL_tHLgnjLb6jpGuFmoC3cVahqlNmdFtYWoLqHIytc7kjrVk7MA' }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            
            <View style={styles.heroTopRow}>
              <View style={styles.tagsContainer}>
                <View style={styles.activeTag}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeTagText}>ACTIVE NOW</Text>
                </View>
                <Text style={styles.genreTag}>INDUSTRIAL TECHNO</Text>
              </View>
            </View>

            <Text style={styles.tribeTitle}>NEON VOID</Text>
            <Text style={styles.tribeDescription}>
              A collective forged in the deep underground. We chase the heaviest basslines and the sharpest lasers across the global industrial circuit.
            </Text>

            <View style={styles.heroBottomRow}>
              <View style={styles.membersAvatars}>
                <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD7-kR46WJcsD4w70zapl1ccfJLDRneFT1GucAKI_4o9FDzgiKNskQSXwijUeLyJjf3HJO7SSDx67C6fNwk75ZVkYzs5qT8QbnIXRJsumTysPrsxisEgGaCZAozPEcjQ1UDW7Jqn-dPhlmqV-QNT8B4NeR2IAO96DPb73Tu8o1beordkKsELaIPZobWGCz7RFukfm1oXqbMHKPa7zb4VfzjGy2mutkdl5LokMEzLwDoc_Mnv9ArJ2WtMygouy6D3_N2uiXLIk_lAP_J' }} style={styles.memberAvatar} />
                <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCYhDRBLLcV_d7wuJ6VRcpLKJoyK-XYyc9BBHGu32AxWylh7jdNDyGwbB5wUEU2QqVPnVW4PQkSZY4m7VqWTFiqJlFJvfjYCQdig-LpoUijE2_BXUHdOZ5kpsyCaTqIXJe0sp--u5mtNAkz_0sQFBVqjwWxthUWQ-3a_0OA4A4K9q0jL34S5rhEl7IA0ys_IXWDENNL3P8qyeancniA7Hc46rlYTc6GxAp8DLj8YQxDLm-OOP9E1jW8qC_2AneZKkzHET7nnmulSo3-' }} style={[styles.memberAvatar, { marginLeft: -12 }]} />
                <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQmy9g98Tmfct-DtpxGDRQVpT2RTo_5Ls9jzq5hfS8b3nNSNBwfuAfeoEaIQY_7MYBQhbmJRHIudrrUeM1aPqshV2RmK_0CGF7N8EDVDSjkHXC9GESBmrHgiFj9Ifwbi8QE-Qx2n9985S4Vf2xo-66oeedbYvrwCMDejJdIneXtNP85cwvdX159ksuEWlTwX4rK6l4CcfKNLzD2tCLEtFWKojRYG5i1UyIm6iI177MN_bsBlE8YK4C2wvw53nSwVts4ndTl9-sK5Qp' }} style={[styles.memberAvatar, { marginLeft: -12 }]} />
                <View style={[styles.memberCountBadge, { marginLeft: -12 }]}>
                  <Text style={styles.memberCountText}>+4.2K</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.memberButton}>
                <MaterialCommunityIcons name="check-circle" size={18} color="#3cd7ff" />
                <Text style={styles.memberButtonText}>MEMBER</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>

        <View style={styles.contentPadding}>
          
          {/* Header Title */}
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="broadcast" size={24} color="#cdbdff" />
            <Text style={styles.sectionTitle}>Tribe Signal</Text>
          </View>

          {/* Signal Posts */}
          <View style={styles.postsContainer}>
            <GlassCard style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.postAuthor}>
                  <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4bLvNfDHSAg5g4w3cwCBIPdwggBuokspqgJFQ7s1D_QxPDDgfGtis4ajH9sl5YefufsabUjFzYS-Pa5t4w1heTN6QJr7I1DGRg5fBx4ly30ymCvIfBtlRzXnk0B-tVG8YkNzgfn2Am8NgnVZp-QWB_ZX_xz7BIR8obuF6ttPgD6NqpNaPLtT2Smh9P7AV3O-dT07NER0XSEaPkSZdi1R7ud6p6IMieQPFUPCBNzXmDY5UkhZti38hJf6ns2RIIh7Pqdv0Om0i6-ms' }} style={styles.postAvatar} />
                  <View>
                    <Text style={styles.postName}>Kaelen_X</Text>
                    <Text style={styles.postTime}>2 hours ago</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="dots-horizontal" size={24} color="#948ea1" />
              </View>
              <Text style={styles.postText}>
                Just got confirmed for the Monolith Experience. Who else is hitting the main room for Sara Landry? 🖤🔥
              </Text>
              <View style={styles.postActions}>
                <View style={styles.actionItem}>
                  <MaterialCommunityIcons name="heart-outline" size={20} color="#cac3d8" />
                  <Text style={styles.actionText}>243</Text>
                </View>
                <View style={styles.actionItem}>
                  <MaterialCommunityIcons name="comment-outline" size={20} color="#cac3d8" />
                  <Text style={styles.actionText}>42</Text>
                </View>
              </View>
            </GlassCard>

            <GlassCard style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.postAuthor}>
                  <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAmmETsDnDxtLlWTf0r69EHW-pEDTgF9yDPAoSJlJRh5JwDIXU71eZlTdu0KEqiNJrVVcpv9s1X2QpquNYBoJS9K7mpBNMYo0KyVLV4UO--4-4zqh04wj9cN_dXo_JvNFY5yIdOa-GVD_SxfM3hlSauL_BkwM8jE75GCPRu7LoQr1VY43wwo8zzyuBFuj5pgfP-3y8g98I9pYVfgk374bkGt1sNHKRLaWRLeXN6YVgIwTw4srjHSNWmWFrYqZvtEp--hY2Gyl6B7dSH' }} style={styles.postAvatar} />
                  <View>
                    <Text style={styles.postName}>Nova_Bass</Text>
                    <Text style={styles.postTime}>5 hours ago</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="dots-horizontal" size={24} color="#948ea1" />
              </View>
              <Text style={styles.postText}>
                Last night's pop-up set was insane. The energy was unmatched.
              </Text>
              <Image 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDwf4kM1YalIws1Pqlzt_45q2lYIVaW2PHMK_Kz0j2KTDXaFLMPepFfrRKnnhJDwT2G-zN47HJIBBnb9AwLSk0zNqnWWaqUg1UWUoBnIMvqZo0DMIvPA_8STY_zvSHl_i7VvSWs8JZrarfBESwB10jVcpOnD69IAz_1tFL9FgMw2e0OSh1-chIw_KWW8CihqGMyCl5zc5rL8vwIR-WsqTcKoTqMEDXK8OLZoYEsTVE4fembHocXwT-tUxXwnLT1wWTQjMtKfix0Vw-f' }}
                style={styles.postImage}
              />
              <View style={styles.postActions}>
                <View style={styles.actionItem}>
                  <MaterialCommunityIcons name="heart" size={20} color="#cdbdff" />
                  <Text style={[styles.actionText, { color: '#cdbdff' }]}>892</Text>
                </View>
                <View style={styles.actionItem}>
                  <MaterialCommunityIcons name="comment-outline" size={20} color="#cac3d8" />
                  <Text style={styles.actionText}>156</Text>
                </View>
              </View>
            </GlassCard>
          </View>

          {/* Next Deployment */}
          <View style={styles.neonBorderCard}>
            <View style={styles.neonBorderPulse} />
            <GlassCard style={[styles.deploymentCard, { borderWidth: 0 }]}>
              <MaterialCommunityIcons name="calendar" size={48} color="rgba(255,255,255,0.05)" style={styles.bgIcon} />
              <Text style={styles.deploymentEyebrow}>NEXT DEPLOYMENT</Text>
              <Text style={styles.deploymentTitle}>Monolith Experience</Text>
              <Text style={styles.deploymentSubtitle}>Dec 20 • Mumbai</Text>
              <TouchableOpacity style={styles.protocolButton}>
                <Text style={styles.protocolButtonText}>VIEW PROTOCOL</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>

          {/* Core Roster */}
          <GlassCard style={styles.rosterCard}>
            <View style={styles.rosterHeader}>
              <Text style={styles.rosterTitle}>Core Roster</Text>
              <Text style={styles.rosterSeeAll}>SEE ALL</Text>
            </View>

            <View style={styles.rosterList}>
              <TouchableOpacity style={styles.rosterItem}>
                <View style={styles.rosterItemLeft}>
                  <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwvjDPYw7843sCJr119QPtkM8kvTLRd1M7Ys4goDtFJtTf2NkTXaVkI0kZiLKni2jtAxX3rZIxiMODP2nOrjwRw4iJlbdY03v20l6fMEtFoV74iT7Xj--DD-Y9H2uxpFE7vWyjT1d71w1XB7qXx4mHNwz3NmrVfk0h6RQVaS2t3sftGFLx0igsMc8q91hvuLGWUER4D_M77BrilHGOXtVFBgBXSu7w6mdY3LttwBwG3Wap8Knj2DdGSDK9AJxiNkcScxgrwmJLwNt0' }} style={styles.rosterAvatar} />
                  <View>
                    <Text style={styles.rosterName}>Vex_Machine</Text>
                    <Text style={[styles.rosterRole, { color: '#ffafd3' }]}>FOUNDER</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#948ea1" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.rosterItem}>
                <View style={styles.rosterItemLeft}>
                  <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBt8t9dRSFoHUAFhrO-XmtXyGsp_0ZVmI_ykdX7MWVls9REqiEnLB7-JFwYWra8-LL7-OKnHzQELfceGlkbnBBp6Aa_dDwIh9ZiEqiIEWDxUYAyqhzzMrelxN36lOnYpZWhls8eCveRsHN5ZOredsad6RjiIddJ4GY4p_jTEOPXD-PxAo_UDI0L6GjN5_DkTtNL62vauA8iogj6W9gkGCfPBr2t2fgHvxTc4hI8zAirsyvB35cC8hdHur4vl85n5VlRXOZ1Rf_87ZKX' }} style={styles.rosterAvatar} />
                  <View>
                    <Text style={styles.rosterName}>Kaelen_X</Text>
                    <Text style={styles.rosterRole}>MODERATOR</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#948ea1" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.rosterItem}>
                <View style={styles.rosterItemLeft}>
                  <Image source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDUmjc1PdoioXXlG7NZiVdM89Q7fNHRBuvsKUF7Uguc1y11L1jgLWJVoMjB7iRR1yq-3fOVBpaAqjNPhb-HKKcNlL3_-_MQb59c1p_R0sRJC1jaN46ar70jnobVhcTriFPH8TCITx367d3gajeezC8AHkV1TbjfZH1FPP1zHWGNC2DetxLJRaPlWZRKGdGVW9FOFKToiUVjZp5WhxoM_3qGLvgrmsw6iYoGgRGF2q-EBKGKqwyKPFNV4JC0FBxwPI4mwHlvSXM7BA9l' }} style={styles.rosterAvatar} />
                  <View>
                    <Text style={styles.rosterName}>Nova_Bass</Text>
                    <Text style={styles.rosterRole}>VANGUARD</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#948ea1" />
              </TouchableOpacity>
            </View>
          </GlassCard>

        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  heroSection: {
    height: 480,
    width: '100%',
    position: 'relative',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.7,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5,5,5,0.6)',
    justifyContent: 'flex-end',
    padding: 24,
    paddingBottom: 40,
  },
  heroTopRow: {
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 64, 177, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 64, 177, 0.3)',
    gap: 6,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ff40b1',
  },
  activeTagText: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffafd3',
  },
  genreTag: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cac3d8',
    letterSpacing: 2,
  },
  tribeTitle: {
    fontFamily: 'Sora',
    fontSize: 44,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  tribeDescription: {
    fontFamily: 'Sora',
    fontSize: 16,
    color: '#e5e2e1',
    lineHeight: 24,
    marginBottom: 24,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  membersAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#050505',
  },
  memberCountBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#353534',
    borderWidth: 2,
    borderColor: '#050505',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberCountText: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  memberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#201f1f',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(60, 215, 255, 0.3)',
    gap: 8,
  },
  memberButtonText: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3cd7ff',
  },
  contentPadding: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'Sora',
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  postsContainer: {
    gap: 16,
    marginBottom: 32,
  },
  postCard: {
    padding: 20,
    borderRadius: 16,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  postAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  postAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  postName: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  postTime: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    color: '#cac3d8',
    marginTop: 2,
  },
  postText: {
    fontFamily: 'Sora',
    fontSize: 15,
    color: '#e5e2e1',
    lineHeight: 22,
    marginBottom: 16,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  postActions: {
    flexDirection: 'row',
    gap: 24,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
  },
  neonBorderCard: {
    position: 'relative',
    marginBottom: 32,
    borderRadius: 16,
  },
  neonBorderPulse: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#7b4dff',
    shadowColor: '#ff40b1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    opacity: 0.8,
  },
  deploymentCard: {
    padding: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bgIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  deploymentEyebrow: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cdbdff',
    marginBottom: 8,
  },
  deploymentTitle: {
    fontFamily: 'Sora',
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  deploymentSubtitle: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#cac3d8',
    marginBottom: 20,
  },
  protocolButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  protocolButtonText: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  rosterCard: {
    padding: 24,
    borderRadius: 16,
  },
  rosterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  rosterTitle: {
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  rosterSeeAll: {
    fontFamily: 'Space Grotesk',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#948ea1',
    letterSpacing: 1,
  },
  rosterList: {
    gap: 16,
  },
  rosterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rosterItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rosterAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  rosterName: {
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  rosterRole: {
    fontFamily: 'Space Grotesk',
    fontSize: 10,
    fontWeight: 'bold',
    color: '#cac3d8',
  },
});
