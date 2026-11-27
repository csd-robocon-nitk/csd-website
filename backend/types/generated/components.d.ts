import type { Schema, Struct } from '@strapi/strapi';

export interface GeneralTestimonial extends Struct.ComponentSchema {
  collectionName: 'components_general_testimonials';
  info: {
    description: '';
    displayName: 'Testimonial';
    icon: 'emotionHappy';
  };
  attributes: {
    comment: Schema.Attribute.Text;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsImageSlide extends Struct.ComponentSchema {
  collectionName: 'components_projects_image_slides';
  info: {
    displayName: 'Image Slide';
    icon: 'slideshow';
  };
  attributes: {
    description: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface ProjectsImpact extends Struct.ComponentSchema {
  collectionName: 'components_projects_impacts';
  info: {
    description: '';
    displayName: 'Impact';
    icon: 'plus';
  };
  attributes: {
    description: Schema.Attribute.Text;
    metrics: Schema.Attribute.Component<'projects.impact-metrics', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsImpactMetrics extends Struct.ComponentSchema {
  collectionName: 'components_projects_impact_metrics';
  info: {
    displayName: 'Impact Metrics';
    icon: 'chartPie';
  };
  attributes: {
    description: Schema.Attribute.String & Schema.Attribute.Required;
    metric: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsKeyFeatures extends Struct.ComponentSchema {
  collectionName: 'components_projects_key_features';
  info: {
    description: '';
    displayName: 'Key Features';
    icon: 'grid';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsMember extends Struct.ComponentSchema {
  collectionName: 'components_projects_members';
  info: {
    displayName: 'Member';
    icon: 'shield';
  };
  attributes: {
    designation: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsObjectives extends Struct.ComponentSchema {
  collectionName: 'components_projects_objectives';
  info: {
    displayName: 'Objectives';
    icon: 'check';
  };
  attributes: {
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProjectsSubProject extends Struct.ComponentSchema {
  collectionName: 'components_projects_sub_projects';
  info: {
    description: '';
    displayName: 'Sub-Project';
    icon: 'layer';
  };
  attributes: {
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'general.testimonial': GeneralTestimonial;
      'projects.image-slide': ProjectsImageSlide;
      'projects.impact': ProjectsImpact;
      'projects.impact-metrics': ProjectsImpactMetrics;
      'projects.key-features': ProjectsKeyFeatures;
      'projects.member': ProjectsMember;
      'projects.objectives': ProjectsObjectives;
      'projects.sub-project': ProjectsSubProject;
    }
  }
}
